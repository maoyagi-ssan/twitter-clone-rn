/**
 * tweetStore.ts
 * Zustand を使ったツイートのグローバル状態管理
 *
 * 設計のポイント：
 * - persist ミドルウェアで AsyncStorage に自動保存し、再起動後もデータを維持
 * - いいね・リツイートは「楽観的UI更新」を採用
 *   → ボタンを押した瞬間に画面を更新し、API失敗時のみ元に戻す
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tweet } from '../types';
import { tweetApi } from '../services/api';

interface TweetState {
  tweets: Tweet[];
  isLoading: boolean;    // 初回ロード中フラグ
  isRefreshing: boolean; // プルリフレッシュ中フラグ
  error: string | null;  // エラーメッセージ（null = エラーなし）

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

      /**
       * タイムラインを初回取得する
       * AsyncStorage に保存済みデータがある場合はスキップ
       */
      fetchTweets: async () => {
        if (get().tweets.length > 0) return;
        set({ isLoading: true, error: null });
        try {
          const tweets = await tweetApi.getTimeline();
          set({ tweets, isLoading: false });
        } catch (e) {
          set({ error: 'タイムラインの取得に失敗しました', isLoading: false });
        }
      },

      /**
       * プルリフレッシュ時にタイムラインを再取得する
       */
      refreshTweets: async () => {
        set({ isRefreshing: true, error: null });
        try {
          const tweets = await tweetApi.getTimeline();
          // 自分の投稿（CURRENT_USER.id = 'u0'）でAPIに存在しないものだけ残す
          const myTweets = get().tweets.filter(
            t => t.author.id === 'u0' && !tweets.some(r => r.id === t.id)
          );
          set({ tweets: [...myTweets, ...tweets], isRefreshing: false });
        } catch (e) {
          set({ error: '更新に失敗しました', isRefreshing: false });
        }
      },

      /**
       * いいねの切り替え
       */
      toggleLike: async (tweetId: string) => {
        // Step1: 先に画面を更新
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
          set(state => ({
            tweets: state.tweets.map(t =>
              t.id === tweetId
                ? { ...t, isLiked: !t.isLiked, likesCount: t.isLiked ? t.likesCount - 1 : t.likesCount + 1 }
                : t
            ),
          }));
        }
      },

      /**
       * リツイートの切り替え
       * いいねと同様の楽観的UI更新パターンを採用
       */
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
          // ロールバック
          set(state => ({
            tweets: state.tweets.map(t =>
              t.id === tweetId
                ? { ...t, isRetweeted: !t.isRetweeted, retweetsCount: t.isRetweeted ? t.retweetsCount - 1 : t.retweetsCount + 1 }
                : t
            ),
          }));
        }
      },

      /**
       * ブックマークの切り替え
       * オフライン操作のみでAPIは叩かない（ローカル保存のみ）
       */
      toggleBookmark: (tweetId: string) => {
        set(state => ({
          tweets: state.tweets.map(t =>
            t.id === tweetId ? { ...t, isBookmarked: !t.isBookmarked } : t
          ),
        }));
      },

      /**
       * 新しいツイートを投稿する
       * APIで投稿後、タイムラインの先頭に追加して即座に表示する
       */
      addTweet: async (content: string, imageUris?: string[]) => {
        try {
          const newTweet = await tweetApi.postTweet(content, undefined, imageUris);
          // タイムラインの先頭に追加（最新順を維持）
          set(state => ({ tweets: [newTweet, ...state.tweets] }));
        } catch (e) {
          set({ error: '投稿に失敗しました' });
        }
      },

      /**
       * 返信数を1増やす
       * TweetDetailScreen で返信が追加されたときに呼ばれる
       * タイムラインの該当ツイートのカウントをリアルタイムで更新する
       */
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
      name: 'tweet-storage', // AsyncStorage のキー名
      storage: createJSONStorage(() => AsyncStorage),
      // ローディング状態は保存不要なので tweets のみ永続化
      partialize: state => ({
        tweets: state.tweets,
      }),
    }
  )
);