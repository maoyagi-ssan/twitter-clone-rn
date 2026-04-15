import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tweet } from '../types';
import { MOCK_REPLIES } from '../data/mockData';
import { CURRENT_USER } from '../data/mockData';

interface ReplyState {
  // ツイートIDをキーに返信を管理
  replies: { [tweetId: string]: Tweet[] };

  fetchReplies: (tweetId: string) => void;
  addReply: (tweetId: string, content: string, imageUris?: string[]) => void;
  toggleReplyLike: (tweetId: string, replyId: string) => void;
}

export const useReplyStore = create<ReplyState>()(
  persist(
    (set, get) => ({
      replies: MOCK_REPLIES, // 初期値はモックデータ

      fetchReplies: (tweetId: string) => {
        // すでにデータがあればスキップ
        if (get().replies[tweetId]) return;
        set(state => ({
          replies: { ...state.replies, [tweetId]: [] },
        }));
      },

      addReply: (tweetId: string, content: string, imageUris?: string[]) => {
        const newReply: Tweet = {
          id: `reply_${Date.now()}`,
          author: CURRENT_USER,
          content,
          imageUrls: imageUris,
          createdAt: new Date().toISOString(),
          likesCount: 0,
          retweetsCount: 0,
          repliesCount: 0,
          viewsCount: 0,
          isLiked: false,
          isRetweeted: false,
          isBookmarked: false,
          replyTo: tweetId,
        };
        set(state => ({
          replies: {
            ...state.replies,
            [tweetId]: [newReply, ...(state.replies[tweetId] ?? [])],
          },
        }));
      },

      toggleReplyLike: (tweetId: string, replyId: string) => {
        set(state => ({
          replies: {
            ...state.replies,
            [tweetId]: (state.replies[tweetId] ?? []).map(r =>
              r.id === replyId
                ? { ...r, isLiked: !r.isLiked, likesCount: r.isLiked ? r.likesCount - 1 : r.likesCount + 1 }
                : r
            ),
          },
        }));
      },
    }),
    {
      name: 'reply-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);