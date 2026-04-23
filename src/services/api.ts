/**
 * api.ts
 *
 * Axiosを使ったAPIクライアントの設定とAPIメソッドの定義。
 *
 * 現在はバックエンドが存在しないため、モックデータを返す実装になっているが、
 * 本番環境では baseURL を変更し、コメントアウトされた axios の呼び出しに
 * 切り替えるだけで実際のAPIと接続できる設計になっている。
 */

import axios from 'axios';
import { Tweet, User } from '../types';
import { MOCK_TWEETS, MOCK_USERS, CURRENT_USER } from '../data/mockData';

// ==============================
// Axiosインスタンスの設定
// ==============================

const apiClient = axios.create({
  baseURL: 'https://api.example.com/v1', // 本番APIのエンドポイント
  timeout: 10000, // 10秒でタイムアウト
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * リクエストインターセプター
 * すべてのAPIリクエストに認証トークンを自動付与する。
 * 本番では SecureStore や AsyncStorage からトークンを取得する。
 */
apiClient.interceptors.request.use(config => {
  const token = 'dummy-auth-token';
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * レスポンスインターセプター
 * 401エラー（認証切れ）を検知してログアウト処理などを行う。
 */
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      console.warn('認証エラー: ログインし直してください');
    }
    return Promise.reject(error);
  }
);

// ==============================
// モックのシミュレーション用ユーティリティ
// ==============================

/**
 * APIのレイテンシをシミュレートする。
 * 本番に切り替えたあとは不要になる。
 */
const simulateDelay = (ms = 800) =>
  new Promise(resolve => setTimeout(resolve, ms));

// ==============================
// ツイート関連のAPIメソッド
// ==============================

export const tweetApi = {
  /**
   * タイムラインのツイート一覧を取得する。
   * 本番: GET /timeline
   */
  getTimeline: async (): Promise<Tweet[]> => {
    await simulateDelay();
    // 本番: const { data } = await apiClient.get<Tweet[]>('/timeline');
    return MOCK_TWEETS;
  },

  /**
   * 指定IDのツイートを取得する。
   * 本番: GET /tweets/:tweetId
   */
  getTweet: async (tweetId: string): Promise<Tweet> => {
    await simulateDelay(400);
    // 本番: const { data } = await apiClient.get<Tweet>(`/tweets/${tweetId}`);
    const tweet = MOCK_TWEETS.find(t => t.id === tweetId);
    if (!tweet) throw new Error('ツイートが見つかりません');
    return tweet;
  },

  /**
   * 新しいツイートを投稿する。
   * 本番: POST /tweets
   *
   * @param content - ツイート本文
   * @param replyToId - 返信先のツイートID（返信の場合）
   * @param imageUris - 添付画像のURI（最大4枚）
   */
  postTweet: async (content: string, replyToId?: string, imageUris?: string[], currentUser?: User): Promise<Tweet> => {
    await simulateDelay(600);
    const newTweet: Tweet = {
      id: `t_${Date.now()}`,
      author: currentUser ?? CURRENT_USER, // ログイン中のユーザー情報を使う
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
      replyTo: replyToId,
    };
    return newTweet;
  },

  /**
   * いいねのトグル（追加 / 取り消し）。
   * 本番: POST /tweets/:tweetId/like
   */
  toggleLike: async (tweetId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/tweets/${tweetId}/like`);
  },

  /**
   * リツイートのトグル（追加 / 取り消し）。
   * 本番: POST /tweets/:tweetId/retweet
   */
  toggleRetweet: async (tweetId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/tweets/${tweetId}/retweet`);
  },
};

// ==============================
// ユーザー関連のAPIメソッド
// ==============================

export const userApi = {
  /**
   * 指定IDのユーザー情報を取得する。
   * 本番: GET /users/:userId
   */
  getUser: async (userId: string): Promise<User> => {
    await simulateDelay(500);
    // 本番: const { data } = await apiClient.get<User>(`/users/${userId}`);
    const user = MOCK_USERS.find(u => u.id === userId) ?? CURRENT_USER;
    return user;
  },

  /**
   * キーワードでユーザーを検索する。
   * 本番: GET /users/search?q=:query
   */
  searchUsers: async (query: string): Promise<User[]> => {
    await simulateDelay(400);
    // 本番: const { data } = await apiClient.get<User[]>('/users/search', { params: { q: query } });
    return MOCK_USERS.filter(
      u =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.username.toLowerCase().includes(query.toLowerCase())
    );
  },

  /**
   * フォローのトグル（フォロー / フォロー解除）。
   * 本番: POST /users/:userId/follow
   */
  toggleFollow: async (userId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/users/${userId}/follow`);
  },
};