/**
 * EditProfileScreen.tsx
 * プロフィール編集画面
 *
 * 編集できる項目：
 * - アバター画像（カメラ・ライブラリから選択）
 * - 名前
 * - ユーザー名
 * - 自己紹介（bio）
 *
 * 保存時に Firestore の users/{userId} を更新する
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing } from '../utils/theme';
import { useUserStore } from '../store/userStore';

const EditProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { profile, updateProfile } = useUserStore();

  const [name, setName] = useState(profile?.name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? '');
  const [isSaving, setIsSaving] = useState(false);

  /** アバター画像をライブラリから選択 */
  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('許可が必要です', '写真へのアクセスを許可してください');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // 正方形にトリミング
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatarUrl(result.assets[0].uri);
    }
  };

  /** 変更を保存する */
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('エラー', '名前を入力してください');
      return;
    }
    if (!username.trim()) {
      Alert.alert('エラー', 'ユーザー名を入力してください');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'),
        bio: bio.trim(),
        avatarUrl,
      });
      Alert.alert('保存完了', 'プロフィールを更新しました', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('エラー', '保存に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
          <Text style={styles.cancelText}>キャンセル</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>プロフィールを編集</Text>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size={16} color={Colors.white} />
          ) : (
            <Text style={styles.saveButtonText}>保存</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* バナー */}
        <View style={styles.bannerArea}>
          <View style={styles.banner} />
        </View>

        {/* アバター */}
        <View style={styles.avatarArea}>
          <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrapper}>
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
            <View style={styles.avatarOverlay}>
              <FontAwesome name="camera" size={20} color={Colors.white} />
            </View>
          </TouchableOpacity>
        </View>

        {/* 入力フォーム */}
        <View style={styles.form}>
          {/* 名前 */}
          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>名前</Text>
            <TextInput
              style={styles.fieldInput}
              value={name}
              onChangeText={setName}
              placeholder="名前を入力"
              placeholderTextColor={Colors.textSecondary}
              maxLength={50}
            />
            <Text style={styles.charCount}>{name.length}/50</Text>
          </View>

          <View style={styles.divider} />

          {/* ユーザー名 */}
          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>ユーザー名</Text>
            <View style={styles.usernameWrapper}>
              <Text style={styles.atSign}>@</Text>
              <TextInput
                style={styles.fieldInput}
                value={username}
                onChangeText={setUsername}
                placeholder="username"
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="none"
                maxLength={20}
              />
            </View>
            <Text style={styles.charCount}>{username.length}/20</Text>
          </View>

          <View style={styles.divider} />

          {/* 自己紹介 */}
          <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>自己紹介</Text>
            <TextInput
              style={[styles.fieldInput, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              placeholder="自己紹介を入力"
              placeholderTextColor={Colors.textSecondary}
              multiline
              maxLength={160}
            />
            <Text style={styles.charCount}>{bio.length}/160</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  cancelButton: { padding: 4 },
  cancelText: { fontSize: 16, color: Colors.textPrimary },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  saveButton: {
    backgroundColor: Colors.textPrimary, borderRadius: 20,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs,
  },
  saveButtonDisabled: { opacity: 0.5 },
  saveButtonText: { color: Colors.background, fontWeight: '700', fontSize: 14 },
  bannerArea: { height: 120, backgroundColor: Colors.primary, opacity: 0.3 },
  banner: { flex: 1 },
  avatarArea: {
    paddingHorizontal: Spacing.lg,
    marginTop: -40,
    marginBottom: Spacing.lg,
  },
  avatarWrapper: {
    width: 80, height: 80, borderRadius: 40,
    overflow: 'hidden', position: 'relative',
    borderWidth: 3, borderColor: Colors.background,
  },
  avatar: { width: '100%', height: '100%' },
  avatarOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  form: { paddingHorizontal: Spacing.lg },
  fieldWrapper: { paddingVertical: Spacing.md },
  fieldLabel: { fontSize: 13, color: Colors.primary, fontWeight: '600', marginBottom: 4 },
  usernameWrapper: { flexDirection: 'row', alignItems: 'center' },
  atSign: { fontSize: 16, color: Colors.textSecondary, marginRight: 2 },
  fieldInput: {
    fontSize: 16, color: Colors.textPrimary,
    paddingVertical: Spacing.xs, flex: 1,
  },
  bioInput: { minHeight: 80, textAlignVertical: 'top' },
  charCount: { fontSize: 12, color: Colors.textSecondary, textAlign: 'right', marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
});

export default EditProfileScreen;