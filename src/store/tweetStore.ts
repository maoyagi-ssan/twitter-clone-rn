import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tweet } from '../types';
import { tweetApi } from '../services/api';

interface TweetState {
  tweets: Tweet[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;

  fetchTweets: () => Promise<void>;
  refreshTweets: () => Promise<void>;
  toggleLike: (tweetId: string) => Promise<void>;
  toggleRetweet: (tweetId: string) => Promise<void>;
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

      fetchTweets: async () => {
        // すでにツイートがある場合はスキップ（保存済みデータを優先）
        if (get().tweets.length > 0) return;
        set({ isLoading: true, error: null });
        try {
          const tweets = await tweetApi.getTimeline();
          set({ tweets, isLoading: false });
        } catch (e) {
          set({ error: 'タイムラインの取得に失敗しました', isLoading: false });
        }
      },

      refreshTweets: async () => {
        set({ isRefreshing: true, error: null });
        try {
          const tweets = await tweetApi.getTimeline();
          // 自分の投稿ツイートは残しつつ、タイムラインを更新
          const myTweets = get().tweets.filter(
            t => t.author.id === 'u0' && !tweets.some(r => r.id === t.id)
          );
          set({ tweets: [...myTweets, ...tweets], isRefreshing: false });
        } catch (e) {
          set({ error: '更新に失敗しました', isRefreshing: false });
        }
      },

      toggleLike: async (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId
              ? { ...t, isLiked: !t.isLiked, likesCount: t.isLiked ? t.likesCount - 1 : t.likesCount + 1 }
              : t
          ),
        }));
        try {
          await tweetApi.toggleLike(tweetId);
        } catch (e) {
          // 失敗したら元に戻す
          set(state => ({
            tweets: state.tweets.map(t =>
              t.id === tweetId
                ? { ...t, isLiked: !t.isLiked, likesCount: t.isLiked ? t.likesCount - 1 : t.likesCount + 1 }
                : t
            ),
          }));
        }
      },

      toggleRetweet: async (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId
              ? { ...t, isRetweeted: !t.isRetweeted, retweetsCount: t.isRetweeted ? t.retweetsCount - 1 : t.retweetsCount + 1 }
              : t
          ),
        }));
        try {
          await tweetApi.toggleRetweet(tweetId);
        } catch (e) {
          set(state => ({
            tweets: state.tweets.map(t =>
              t.id === tweetId
                ? { ...t, isRetweeted: !t.isRetweeted, retweetsCount: t.isRetweeted ? t.retweetsCount - 1 : t.retweetsCount + 1 }
                : t
            ),
          }));
        }
      },

      toggleBookmark: (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId ? { ...t, isBookmarked: !t.isBookmarked } : t
          ),
        }));
      },

      // ツイートを投稿して端末に保存
      addTweet: async (content: string, imageUris?: string[]) => {
        try {
          const newTweet = await tweetApi.postTweet(content, undefined, imageUris);
          set(state => ({ tweets: [newTweet, ...state.tweets] }));
        } catch (e) {
          set({ error: '投稿に失敗しました' });
        }
      },

      incrementRepliesCount: (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId
              ? { ...t, repliesCount: t.repliesCount + 1 }
              : t
          ),
        }));
      },
    }),
    {
      name: 'tweet-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        tweets: state.tweets,
      }),
    }
  )
);