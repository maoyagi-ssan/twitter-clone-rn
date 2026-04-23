/**
 * MessagesScreen.tsx
 * DM（ダイレクトメッセージ）画面
 *
 * 機能：
 * - 会話一覧の表示
 * - チャット画面（モーダル）
 * - メッセージ送信（AsyncStorage に永続化）
 * - 会話を開いたときに未読をリセット
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Spacing } from '../utils/theme';
import Avatar from '../components/Avatar';
import { formatRelativeTime } from '../utils/format';
import { useMessageStore, Conversation } from '../store/messageStore';

const MessagesScreen: React.FC = () => {
  const { conversations, sendMessage, markAsRead } = useMessageStore();
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');

  /** 会話を選択したときの処理 */
  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConv(conv);
    markAsRead(conv.id); // 未読リセット
  };

  /** メッセージ送信 */
  const handleSend = () => {
    if (!inputText.trim() || !selectedConv) return;
    sendMessage(selectedConv.id, inputText.trim());
    // ストアが更新されるので selectedConv も最新に同期
    setSelectedConv(prev =>
      prev ? { ...prev, messages: [...prev.messages, {
        id: `msg_${Date.now()}`,
        text: inputText.trim(),
        fromMe: true,
        createdAt: new Date().toISOString(),
      }]} : null
    );
    setInputText('');
  };

  // ストアから最新の会話データを取得（送信後に反映するため）
  const currentConv = selectedConv
    ? conversations.find(c => c.id === selectedConv.id) ?? selectedConv
    : null;

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>メッセージ</Text>
        <TouchableOpacity>
          <FontAwesome name="pencil-square-o" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* 会話一覧 */}
      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.convRow} onPress={() => handleSelectConversation(item)}>
            <Avatar uri={item.user.avatarUrl} size={50} />
            <View style={styles.convInfo}>
              <View style={styles.convHeader}>
                <Text style={styles.convName}>{item.user.name}</Text>
                <Text style={styles.convTime}>{formatRelativeTime(item.updatedAt)}</Text>
              </View>
              <Text style={styles.convLast} numberOfLines={1}>{item.lastMessage}</Text>
            </View>
            {item.unread > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      {/* チャットモーダル */}
      <Modal
        visible={!!currentConv}
        animationType="slide"
        onRequestClose={() => setSelectedConv(null)}
      >
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            style={styles.chatContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* チャットヘッダー */}
            <View style={styles.chatHeader}>
              <TouchableOpacity onPress={() => setSelectedConv(null)}>
                <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              {currentConv && (
                <View style={styles.chatHeaderUser}>
                  <Avatar uri={currentConv.user.avatarUrl} size={32} />
                  <Text style={styles.chatHeaderName}>{currentConv.user.name}</Text>
                </View>
              )}
              <TouchableOpacity>
                <FontAwesome name="info-circle" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            {/* メッセージ一覧 */}
            <FlatList
              data={currentConv?.messages}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.messagesList}
              // 新しいメッセージが来たら一番下にスクロール
              onContentSizeChange={() => {}}
              renderItem={({ item }) => (
                <View style={[styles.messageBubble, item.fromMe ? styles.myBubble : styles.theirBubble]}>
                  <Text style={[styles.messageText, item.fromMe && styles.myText]}>
                    {item.text}
                  </Text>
                  <Text style={[styles.messageTime, item.fromMe && styles.myTime]}>
                    {formatRelativeTime(item.createdAt)}
                  </Text>
                </View>
              )}
            />

            {/* 入力エリア */}
            <View style={styles.inputArea}>
              <TouchableOpacity style={styles.inputIcon}>
                <FontAwesome name="image" size={20} color={Colors.primary} />
              </TouchableOpacity>
              <TextInput
                style={styles.textInput}
                placeholder="メッセージを入力..."
                placeholderTextColor={Colors.textSecondary}
                value={inputText}
                onChangeText={setInputText}
                multiline
              />
              <TouchableOpacity
                onPress={handleSend}
                disabled={!inputText.trim()}
              >
                <FontAwesome
                  name="send"
                  size={20}
                  color={inputText.trim() ? Colors.primary : Colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  convRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border, gap: Spacing.md,
  },
  convInfo: { flex: 1 },
  convHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  convName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  convTime: { fontSize: 13, color: Colors.textSecondary },
  convLast: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  unreadBadge: {
    backgroundColor: Colors.primary, borderRadius: 10,
    minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6,
  },
  unreadText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  chatContainer: { flex: 1, backgroundColor: Colors.background },
  chatHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  chatHeaderUser: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  chatHeaderName: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  messagesList: { padding: Spacing.lg, gap: Spacing.md },
  messageBubble: {
    maxWidth: '75%', padding: Spacing.md, borderRadius: 18, marginBottom: Spacing.sm,
  },
  myBubble: { alignSelf: 'flex-end', backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: Colors.surface, borderBottomLeftRadius: 4 },
  messageText: { fontSize: 15, color: Colors.textPrimary },
  myText: { color: Colors.white },
  messageTime: { fontSize: 11, color: Colors.textSecondary, marginTop: 4, alignSelf: 'flex-end' },
  myTime: { color: 'rgba(255,255,255,0.6)' },
  inputArea: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border, gap: Spacing.md,
  },
  inputIcon: { padding: 4 },
  textInput: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: 20,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    color: Colors.textPrimary, fontSize: 15, maxHeight: 100,
  },
});

export default MessagesScreen;