/**
 * messageStore.ts
 * DM（ダイレクトメッセージ）の状態管理
 *
 * 設計：
 * - 会話一覧・メッセージを Zustand で管理
 * - AsyncStorage で永続化（再起動後もメッセージが残る）
 * - 送信したメッセージはリアルタイムで会話一覧の最新メッセージに反映
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_USERS } from '../data/mockData';

export interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  user: typeof MOCK_USERS[0];
  lastMessage: string;
  updatedAt: string;
  unread: number;
  messages: Message[];
}

/** 初期の会話データ */
const INITIAL_CONVERSATIONS: Conversation[] = [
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
    lastMessage: '14時でOKです！',
    updatedAt: '2024-04-14T22:05:00Z',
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

interface MessageState {
  conversations: Conversation[];

  /** メッセージを送信する */
  sendMessage: (conversationId: string, text: string) => void;

  /** 会話の未読をリセットする */
  markAsRead: (conversationId: string) => void;
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set) => ({
      conversations: INITIAL_CONVERSATIONS,

      /**
       * メッセージを送信する
       * 該当会話のメッセージ末尾に追加し、会話一覧の lastMessage も更新する
       */
      sendMessage: (conversationId: string, text: string) => {
        const newMessage: Message = {
          id: `msg_${Date.now()}`,
          text,
          fromMe: true,
          createdAt: new Date().toISOString(),
        };

        set(state => ({
          conversations: state.conversations.map(conv =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: [...conv.messages, newMessage],
                  lastMessage: text,
                  updatedAt: newMessage.createdAt,
                }
              : conv
          ),
        }));
      },

      /**
       * 会話を開いたときに未読をリセットする
       */
      markAsRead: (conversationId: string) => {
        set(state => ({
          conversations: state.conversations.map(conv =>
            conv.id === conversationId ? { ...conv, unread: 0 } : conv
          ),
        }));
      },
    }),
    {
      name: 'message-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);