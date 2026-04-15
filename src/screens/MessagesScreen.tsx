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
import { MOCK_USERS } from '../data/mockData';
import Avatar from '../components/Avatar';
import { formatRelativeTime } from '../utils/format';

interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  user: typeof MOCK_USERS[0];
  lastMessage: string;
  updatedAt: string;
  unread: number;
  messages: Message[];
}

const CONVERSATIONS: Conversation[] = [
  {
    id: 'c1',
    user: MOCK_USERS[0],
    lastMessage: 'ありがとうございます！参考になりました 🙏',
    updatedAt: '2024-04-15T10:00:00Z',
    unread: 2,
    messages: [
      { id: 'm1', text: 'React Nativeの記事読みました！', fromMe: true, createdAt: '2024-04-15T09:50:00Z' },
      { id: 'm2', text: 'ありがとうございます！参考になりました 🙏', fromMe: false, createdAt: '2024-04-15T10:00:00Z' },
    ],
  },
  {
    id: 'c2',
    user: MOCK_USERS[1],
    lastMessage: '明日のミーティングの件ですが...',
    updatedAt: '2024-04-14T22:00:00Z',
    unread: 0,
    messages: [
      { id: 'm3', text: '明日のミーティングの件ですが...', fromMe: false, createdAt: '2024-04-14T22:00:00Z' },
      { id: 'm4', text: '14時でOKです！', fromMe: true, createdAt: '2024-04-14T22:05:00Z' },
    ],
  },
  {
    id: 'c3',
    user: MOCK_USERS[2],
    lastMessage: 'コードレビューお願いできますか？',
    updatedAt: '2024-04-14T18:00:00Z',
    unread: 1,
    messages: [
      { id: 'm5', text: 'コードレビューお願いできますか？', fromMe: false, createdAt: '2024-04-14T18:00:00Z' },
    ],
  },
];

const MessagesScreen: React.FC = () => {
  const [conversations, setConversations] = useState(CONVERSATIONS);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');

  const sendMessage = () => {
    if (!inputText.trim() || !selectedConv) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      fromMe: true,
      createdAt: new Date().toISOString(),
    };
    setConversations(prev =>
      prev.map(c =>
        c.id === selectedConv.id
          ? { ...c, messages: [...c.messages, newMsg], lastMessage: newMsg.text, updatedAt: newMsg.createdAt }
          : c
      )
    );
    setSelectedConv(prev =>
      prev ? { ...prev, messages: [...prev.messages, newMsg] } : null
    );
    setInputText('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>メッセージ</Text>
        <TouchableOpacity>
          <FontAwesome name="pencil-square-o" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.convRow} onPress={() => setSelectedConv(item)}>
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

      {/* Chat Modal */}
      <Modal visible={!!selectedConv} animationType="slide" onRequestClose={() => setSelectedConv(null)}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            style={styles.chatContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.chatHeader}>
              <TouchableOpacity onPress={() => setSelectedConv(null)}>
                <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              {selectedConv && (
                <View style={styles.chatHeaderUser}>
                  <Avatar uri={selectedConv.user.avatarUrl} size={32} />
                  <Text style={styles.chatHeaderName}>{selectedConv.user.name}</Text>
                </View>
              )}
              <TouchableOpacity>
                <FontAwesome name="info-circle" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={selectedConv?.messages}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.messagesList}
              renderItem={({ item }) => (
                <View style={[styles.messageBubble, item.fromMe ? styles.myBubble : styles.theirBubble]}>
                  <Text style={[styles.messageText, item.fromMe && styles.myText]}>{item.text}</Text>
                  <Text style={styles.messageTime}>{formatRelativeTime(item.createdAt)}</Text>
                </View>
              )}
            />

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
              <TouchableOpacity onPress={sendMessage} disabled={!inputText.trim()}>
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
  messageTime: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 4, alignSelf: 'flex-end' },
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