import { useState, useCallback } from 'react';
import { Tweet } from '../types';
import { MOCK_TWEETS } from '../data/mockData';

interface UseTweetsReturn {
  tweets: Tweet[];
  isLoading: boolean;
  isRefreshing: boolean;
  refresh: () => Promise<void>;
  toggleLike: (tweetId: string) => void;
  toggleRetweet: (tweetId: string) => void;
  toggleBookmark: (tweetId: string) => void;
  addTweet: (content: string) => void;
}

export const useTweets = (): UseTweetsReturn => {
  const [tweets, setTweets] = useState<Tweet[]>(MOCK_TWEETS);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  }, []);

  const toggleLike = useCallback((tweetId: string) => {
    setTweets(prev =>
      prev.map(tweet => {
        if (tweet.id !== tweetId) return tweet;
        return {
          ...tweet,
          isLiked: !tweet.isLiked,
          likesCount: tweet.isLiked
            ? tweet.likesCount - 1
            : tweet.likesCount + 1,
        };
      }),
    );
  }, []);

  const toggleRetweet = useCallback((tweetId: string) => {
    setTweets(prev =>
      prev.map(tweet => {
        if (tweet.id !== tweetId) return tweet;
        return {
          ...tweet,
          isRetweeted: !tweet.isRetweeted,
          retweetsCount: tweet.isRetweeted
            ? tweet.retweetsCount - 1
            : tweet.retweetsCount + 1,
        };
      }),
    );
  }, []);

  const toggleBookmark = useCallback((tweetId: string) => {
    setTweets(prev =>
      prev.map(tweet => {
        if (tweet.id !== tweetId) return tweet;
        return { ...tweet, isBookmarked: !tweet.isBookmarked };
      }),
    );
  }, []);

  const addTweet = useCallback((content: string) => {
    // In real app, this would call an API
    console.log('New tweet:', content);
  }, []);

  return {
    tweets,
    isLoading,
    isRefreshing,
    refresh,
    toggleLike,
    toggleRetweet,
    toggleBookmark,
    addTweet,
  };
};
