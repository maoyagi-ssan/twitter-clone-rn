import axios from 'axios';
import { Tweet, User } from '../types';
import { MOCK_TWEETS, MOCK_USERS, CURRENT_USER } from '../data/mockData';

// ==============================
// Axiosインスタンスの設定
// ==============================
const apiClient = axios.create({
  baseURL: 'https://api.example.com/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// リクエストインターセプター（認証トークンを自動付与）
apiClient.interceptors.request.use(config => {
  const token = 'dummy-auth-token';
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// レスポンスインターセプター（エラーハンドリング）
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // 認証エラー → ログアウト処理など
      console.warn('認証エラー: ログインし直してください');
    }
    return Promise.reject(error);
  }
);

// ==============================
// モックAPIのシミュレーション
// ==============================
const simulateDelay = (ms = 800) =>
  new Promise(resolve => setTimeout(resolve, ms));

export const tweetApi = {
  // タイムライン取得
  getTimeline: async (): Promise<Tweet[]> => {
    await simulateDelay();
    // 本番: const { data } = await apiClient.get<Tweet[]>('/timeline');
    return MOCK_TWEETS;
  },

  // ツイート詳細取得
  getTweet: async (tweetId: string): Promise<Tweet> => {
    await simulateDelay(400);
    // 本番: const { data } = await apiClient.get<Tweet>(`/tweets/${tweetId}`);
    const tweet = MOCK_TWEETS.find(t => t.id === tweetId);
    if (!tweet) throw new Error('ツイートが見つかりません');
    return tweet;
  },

  // ツイート投稿
  postTweet: async (content: string, replyToId?: string, imageUris?: string[]): Promise<Tweet> => {
    await simulateDelay(600);
    const newTweet: Tweet = {
      id: `t_${Date.now()}`,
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
      replyTo: replyToId,
    };
    return newTweet;
  },

  // いいね切り替え
  toggleLike: async (tweetId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/tweets/${tweetId}/like`);
  },

  // リツイート切り替え
  toggleRetweet: async (tweetId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/tweets/${tweetId}/retweet`);
  },
};

export const userApi = {
  // ユーザー情報取得
  getUser: async (userId: string): Promise<User> => {
    await simulateDelay(500);
    // 本番: const { data } = await apiClient.get<User>(`/users/${userId}`);
    const user = MOCK_USERS.find(u => u.id === userId) ?? CURRENT_USER;
    return user;
  },

  // ユーザー検索
  searchUsers: async (query: string): Promise<User[]> => {
    await simulateDelay(400);
    // 本番: const { data } = await apiClient.get<User[]>('/users/search', { params: { q: query } });
    return MOCK_USERS.filter(
      u =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.username.toLowerCase().includes(query.toLowerCase())
    );
  },

  // フォロー切り替え
  toggleFollow: async (userId: string): Promise<void> => {
    await simulateDelay(300);
    // 本番: await apiClient.post(`/users/${userId}/follow`);
  },
};