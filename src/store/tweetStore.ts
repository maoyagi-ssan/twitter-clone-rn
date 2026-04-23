/**
 * tweetStore.ts
 * Zustand を使ったツイートのグローバル状態管理
 *
 * 設計のポイント：
 * - Firestore のリアルタイムリスナーでタイムラインを同期
 * - 投稿は Firestore に保存 → 全ユーザーに即座に反映
 * - いいね・リツイート・ブックマークは楽観的UI更新
 * - AsyncStorage でいいね・ブックマーク状態をローカル保存
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tweet } from '../types';
import { postTweetToFirestore, subscribeToTimeline } from '../services/firestoreTweetService';
import { MOCK_TWEETS } from '../data/mockData';
import { useUserStore } from './userStore';

interface TweetState {
  tweets: Tweet[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  // いいね・ブックマーク状態をローカルで保持（Firestoreと別管理）
  likedIds: string[];
  bookmarkedIds: string[];

  subscribeTimeline: () => () => void;
  refreshTweets: () => Promise<void>;
  toggleLike: (tweetId: string) => void;
  toggleRetweet: (tweetId: string) => void;
  toggleBookmark: (tweetId: string) => void;
  addTweet: (content: string, imageUris?: string[]) => Promise<void>;
  incrementRepliesCount: (tweetId: string) => void;
}

export const useTweetStore = create<TweetState>()(
  persist(
    (set, get) => ({
      tweets: [],
      isLoading: false,
      isRefreshing: false,
      error: null,
      likedIds: [],
      bookmarkedIds: [],

      /**
       * Firestore のリアルタイムリスナーを開始する
       * useEffect で呼び出し、アンマウント時に返り値（unsubscribe）を呼ぶ
       */
      subscribeTimeline: () => {
        set({ isLoading: true });
        const unsubscribe = subscribeToTimeline(firestoreTweets => {
          const { likedIds, bookmarkedIds } = get();
          // Firestoreのツイートとローカルのいいね・ブックマーク状態をマージ
          const merged = firestoreTweets.map(t => ({
            ...t,
            isLiked: likedIds.includes(t.id),
            isBookmarked: bookmarkedIds.includes(t.id),
          }));
          // モックデータも末尾に追加（タイムラインを賑やかにする）
          const mockWithState = MOCK_TWEETS.map(t => ({
            ...t,
            isLiked: likedIds.includes(t.id),
            isBookmarked: bookmarkedIds.includes(t.id),
          }));
          set({ tweets: [...merged, ...mockWithState], isLoading: false });
        });
        return unsubscribe;
      },

      refreshTweets: async () => {
        set({ isRefreshing: true });
        await new Promise(resolve => setTimeout(resolve, 500));
        set({ isRefreshing: false });
      },

      /**
       * いいねの切り替え（楽観的UI更新）
       * ローカル状態を先に更新し、likedIds に保存
       */
      toggleLike: (tweetId: string) => {
        const { likedIds } = get();
        const isLiked = likedIds.includes(tweetId);
        const newLikedIds = isLiked
          ? likedIds.filter(id => id !== tweetId)
          : [...likedIds, tweetId];

        set(state => ({
          likedIds: newLikedIds,
          tweets: state.tweets.map(t =>
            t.id === tweetId
              ? { ...t, isLiked: !isLiked, likesCount: isLiked ? t.likesCount - 1 : t.likesCount + 1 }
              : t
          ),
        }));
      },

      toggleRetweet: (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId
              ? { ...t, isRetweeted: !t.isRetweeted, retweetsCount: t.isRetweeted ? t.retweetsCount - 1 : t.retweetsCount + 1 }
              : t
          ),
        }));
      },

      /**
       * ブックマークの切り替え
       * bookmarkedIds にローカル保存
       */
      toggleBookmark: (tweetId: string) => {
        const { bookmarkedIds } = get();
        const isBookmarked = bookmarkedIds.includes(tweetId);
        const newBookmarkedIds = isBookmarked
          ? bookmarkedIds.filter(id => id !== tweetId)
          : [...bookmarkedIds, tweetId];

        set(state => ({
          bookmarkedIds: newBookmarkedIds,
          tweets: state.tweets.map(t =>
            t.id === tweetId ? { ...t, isBookmarked: !isBookmarked } : t
          ),
        }));
      },

      /**
       * ツイートを Firestore に投稿する
       * 投稿後はリアルタイムリスナーが自動でタイムラインを更新する
       */
      addTweet: async (content: string, imageUris?: string[]) => {
        const profile = useUserStore.getState().profile;
        if (!profile) {
          set({ error: 'ログインしてください' });
          return;
        }
        try {
          await postTweetToFirestore(content, profile, imageUris);
          // リスナーが自動更新するので手動追加不要
        } catch (e) {
          console.error('投稿エラー:', e);
          set({ error: '投稿に失敗しました' });
        }
      },

      incrementRepliesCount: (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId ? { ...t, repliesCount: t.repliesCount + 1 } : t
          ),
        }));
      },
    }),
    {
      name: 'tweet-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // いいね・ブックマーク状態のみ永続化
      partialize: state => ({
        likedIds: state.likedIds,
        bookmarkedIds: state.bookmarkedIds,
      }),
    }
  )
);