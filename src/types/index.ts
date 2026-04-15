export interface User {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  tweetsCount: number;
  isVerified: boolean;
  isFollowing: boolean;
  joinedDate: string;
}

export interface Tweet {
  id: string;
  author: User;
  content: string;
  imageUrls?: string[];
  createdAt: string;
  likesCount: number;
  retweetsCount: number;
  repliesCount: number;
  viewsCount: number;
  isLiked: boolean;
  isRetweeted: boolean;
  isBookmarked: boolean;
  replyTo?: string;
  quotedTweet?: Tweet;
}

export interface Notification {
  id: string;
  type: 'like' | 'retweet' | 'follow' | 'reply' | 'mention';
  actor: User;
  tweet?: Tweet;
  createdAt: string;
  isRead: boolean;
}

export type RootTabParamList = {
  Home: undefined;
  Search: undefined;
  Notifications: undefined;
  Messages: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  TweetDetail: { tweetId: string };
  UserProfile: { userId: string };
  Compose: { replyTo?: Tweet };
  EditProfile: undefined;
};
