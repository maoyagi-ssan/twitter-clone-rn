import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Colors, Spacing } from '../utils/theme';
import { Tweet } from '../types';
import { useUserStore } from '../store/userStore';

interface ComposeModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (content: string, imageUris?: string[]) => void;
  replyTo?: Tweet;
}

const MAX_CHARS = 280;
const MAX_IMAGES = 4;

const ComposeModal: React.FC<ComposeModalProps> = ({ visible, onClose, onSubmit, replyTo }) => {
  const { profile } = useUserStore();
  const [text, setText] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [locationText, setLocationText] = useState<string | null>(null);

  const remaining = MAX_CHARS - text.length;
  const canPost = (text.trim().length > 0 || selectedImages.length > 0 || locationText !== null) && remaining >= 0;

  const handlePost = () => {
    if (!canPost) return;
    onSubmit(text.trim(), selectedImages.length > 0 ? selectedImages : undefined);
    setText('');
    setSelectedImages([]);
    setLocationText(null);
    onClose();
  };

  const handleClose = () => {
    setText('');
    setSelectedImages([]);
    setLocationText(null);
    onClose();
  };

  const pickFromLibrary = async () => {
    if (selectedImages.length >= MAX_IMAGES) {
      Alert.alert('上限', `画像は${MAX_IMAGES}枚まで選択できます`);
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要です', '写真へのアクセスを許可してください');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: MAX_IMAGES - selectedImages.length,
      quality: 0.8,
    });
    if (!result.canceled) {
      const uris = result.assets.map(a => a.uri);
      setSelectedImages(prev => [...prev, ...uris].slice(0, MAX_IMAGES));
    }
  };

  const pickFromCamera = async () => {
    if (selectedImages.length >= MAX_IMAGES) {
      Alert.alert('上限', `画像は${MAX_IMAGES}枚まで選択できます`);
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要です', 'カメラへのアクセスを許可してください');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) {
      setSelectedImages(prev => [...prev, result.assets[0].uri].slice(0, MAX_IMAGES));
    }
  };

  const getLocation = async () => {
    if (locationText) {
      setLocationText(null);
      return;
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要です', '位置情報へのアクセスを許可してください');
      return;
    }
    try {
      const location = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      if (geocode.length > 0) {
        const place = geocode[0];
        const name = [place.city, place.region, place.country].filter(Boolean).join(', ');
        setLocationText(name);
      } else {
        setLocationText('現在地');
      }
    } catch (e) {
      Alert.alert('エラー', '位置情報の取得に失敗しました');
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* ヘッダー */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} style={styles.cancelButton}>
              <Text style={styles.cancelText}>キャンセル</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.postButton, !canPost && styles.postButtonDisabled]}
              onPress={handlePost}
              disabled={!canPost}
            >
              <Text style={styles.postText}>{replyTo ? '返信' : '投稿する'}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea} keyboardShouldPersistTaps="handled">
            {/* 返信先 */}
            {replyTo && (
              <View style={styles.replyContext}>
                <Image source={{ uri: replyTo.author.avatarUrl }} style={styles.replyAvatar} />
                <View style={styles.replyInfo}>
                  <Text style={styles.replyName}>{replyTo.author.name}</Text>
                  <Text style={styles.replyContent} numberOfLines={2}>{replyTo.content}</Text>
                </View>
              </View>
            )}

            {/* 入力エリア */}
            <View style={styles.composeArea}>
              <Image source={{ uri: profile?.avatarUrl }} style={styles.avatar} />
              <View style={styles.inputWrapper}>
                {replyTo && (
                  <Text style={styles.replyingTo}>@{replyTo.author.username} に返信</Text>
                )}
                <TextInput
                  style={styles.input}
                  placeholder={replyTo ? '返信をツイート' : 'いまどうしてる？'}
                  placeholderTextColor={Colors.textSecondary}
                  value={text}
                  onChangeText={setText}
                  multiline
                  autoFocus
                  maxLength={MAX_CHARS + 10}
                />

                {/* 画像プレビュー */}
                {selectedImages.length > 0 && (
                  <View style={[styles.imageGrid, selectedImages.length > 1 && styles.imageGridMultiple]}>
                    {selectedImages.map((uri, index) => (
                      <View
                        key={index}
                        style={[styles.imageWrapper, selectedImages.length > 1 && styles.imageWrapperMultiple]}
                      >
                        <Image
                          source={{ uri }}
                          style={selectedImages.length > 1 ? styles.previewImageMultiple : styles.previewImage}
                        />
                        <TouchableOpacity style={styles.removeButton} onPress={() => removeImage(index)}>
                          <FontAwesome name="times" size={12} color={Colors.white} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                {/* 位置情報タグ */}
                {locationText && (
                  <TouchableOpacity style={styles.locationTag} onPress={() => setLocationText(null)}>
                    <FontAwesome name="map-marker" size={13} color={Colors.primary} />
                    <Text style={styles.locationLabel}>{locationText}</Text>
                    <FontAwesome name="times" size={12} color={Colors.primary} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </ScrollView>

          {/* フッター */}
          <View style={styles.footer}>
            <View style={styles.footerIcons}>
              <TouchableOpacity style={styles.iconButton} onPress={pickFromLibrary}>
                <FontAwesome name="image" size={20} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={pickFromCamera}>
                <FontAwesome name="camera" size={20} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton} onPress={getLocation}>
                <FontAwesome
                  name="map-marker"
                  size={20}
                  color={Colors.primary}
                  style={{ opacity: locationText ? 1 : 0.6 }}
                />
              </TouchableOpacity>
            </View>
            <Text style={[
              styles.charCountText,
              remaining < 20 && styles.charCountWarning,
              remaining < 0 && styles.charCountError,
            ]}>
              {remaining}
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  cancelButton: { padding: 4 },
  cancelText: { fontSize: 16, color: Colors.textPrimary },
  postButton: {
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm, borderRadius: 20,
  },
  postButtonDisabled: { opacity: 0.5 },
  postText: { color: Colors.white, fontWeight: '700', fontSize: 15 },
  scrollArea: { flex: 1 },
  replyContext: {
    flexDirection: 'row', padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border, gap: Spacing.md,
  },
  replyAvatar: { width: 36, height: 36, borderRadius: 18 },
  replyInfo: { flex: 1 },
  replyName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  replyContent: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  composeArea: { flexDirection: 'row', padding: Spacing.lg, gap: Spacing.md },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  inputWrapper: { flex: 1 },
  replyingTo: { fontSize: 14, color: Colors.primary, marginBottom: Spacing.sm },
  input: {
    fontSize: 18, color: Colors.textPrimary, lineHeight: 26,
    textAlignVertical: 'top', minHeight: 100,
  },
  imageGrid: { flexDirection: 'column', gap: 8, marginTop: Spacing.sm },
  imageGridMultiple: { flexDirection: 'row', flexWrap: 'wrap' },
  imageWrapper: { position: 'relative', borderRadius: 12, overflow: 'hidden' },
  imageWrapperMultiple: { width: '48%', aspectRatio: 1 },
  previewImage: { width: '100%', height: 250, resizeMode: 'cover' },
  previewImageMultiple: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeButton: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 12,
    width: 24, height: 24, justifyContent: 'center', alignItems: 'center',
  },
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border,
  },
  footerIcons: { flexDirection: 'row', gap: Spacing.lg },
  iconButton: { padding: 4 },
  locationTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.surface, borderRadius: 12,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    alignSelf: 'flex-start', marginTop: Spacing.sm,
    borderWidth: 1, borderColor: Colors.primary,
  },
  locationLabel: { fontSize: 13, color: Colors.primary, fontWeight: '500' },
  charCountText: { fontSize: 14, color: Colors.textSecondary },
  charCountWarning: { color: '#FFA500' },
  charCountError: { color: Colors.like },
});

export default ComposeModal;