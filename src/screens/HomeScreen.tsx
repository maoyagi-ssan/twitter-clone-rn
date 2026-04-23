import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  RefreshControl,
  StatusBar,
  Image,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Tweet } from '../types';
import { Colors, Spacing } from '../utils/theme';
import TweetCard from '../components/TweetCard';
import ComposeButton from '../components/ComposeButton';
import ComposeModal from '../components/ComposeModal';
import { useTweetStore } from '../store/tweetStore';
import { useUserStore } from '../store/userStore';
import { useFollowStore } from '../store/followStore';

type FeedTab = 'recommended' | 'following';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { profile } = useUserStore();
  const { followingIds } = useFollowStore();
  const {
    tweets, isLoading, isRefreshing, error,
    subscribeTimeline, refreshTweets, toggleLike, toggleRetweet, toggleBookmark, addTweet,
  } = useTweetStore();

  const [activeTab, setActiveTab] = useState<FeedTab>('recommended');
  const [composeVisible, setComposeVisible] = useState(false);
  const [replyTweet, setReplyTweet] = useState<Tweet | undefined>();

  useEffect(() => {
    const unsubscribe = subscribeTimeline();
    return unsubscribe;
  }, []);

  // フォロー中タブ：フォローしているユーザーのツイートだけ表示
  const displayTweets = activeTab === 'following'
    ? tweets.filter(t => followingIds.includes(t.author.id))
    : tweets;

  const handleTweetPress = useCallback((tweet: Tweet) => {
    navigation.navigate('TweetDetail', { tweetId: tweet.id });
  }, [navigation]);

  const handleReply = useCallback((tweet: Tweet) => {
    setReplyTweet(tweet);
    setComposeVisible(true);
  }, []);

  const handleAvatarPress = useCallback((userId: string) => {
    navigation.navigate('UserProfile', { userId });
  }, [navigation]);

  const handleCompose = useCallback(() => {
    setReplyTweet(undefined);
    setComposeVisible(true);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Tweet }) => (
      <TweetCard
        tweet={item}
        onPress={handleTweetPress}
        onLike={toggleLike}
        onRetweet={toggleRetweet}
        onBookmark={toggleBookmark}
        onReply={handleReply}
        onAvatarPress={handleAvatarPress}
      />
    ),
    [toggleLike, toggleRetweet, toggleBookmark, handleReply, handleTweetPress],
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size={36} color={Colors.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />

      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Image source={{ uri: profile?.avatarUrl }} style={styles.headerAvatar} />
        </TouchableOpacity>
        <View style={styles.headerTabs}>
          <TouchableOpacity onPress={() => setActiveTab('recommended')}>
            <Text style={activeTab === 'recommended' ? styles.headerTabActive : styles.headerTab}>
              おすすめ
            </Text>
            {activeTab === 'recommended' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('following')}>
            <Text style={activeTab === 'following' ? styles.headerTabActive : styles.headerTab}>
              フォロー中
            </Text>
            {activeTab === 'following' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        </View>
        <FontAwesome name="magic" size={20} color={Colors.textPrimary} />
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={displayTweets}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refreshTweets} tintColor={Colors.primary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          activeTab === 'following' ? (
            <View style={styles.emptyState}>
              <FontAwesome name="user-plus" size={40} color={Colors.textSecondary} />
              <Text style={styles.emptyTitle}>フォロー中のユーザーがいません</Text>
              <Text style={styles.emptyText}>検索からユーザーをフォローしてみましょう</Text>
            </View>
          ) : null
        }
      />

      <ComposeButton onPress={handleCompose} />
      <ComposeModal
        visible={composeVisible}
        onClose={() => setComposeVisible(false)}
        onSubmit={addTweet}
        replyTo={replyTweet}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  headerAvatar: { width: 32, height: 32, borderRadius: 16 },
  headerTabs: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: Spacing.xl },
  headerTabActive: {
    fontSize: 16, fontWeight: '700', color: Colors.textPrimary, paddingBottom: 4,
  },
  headerTab: { fontSize: 16, color: Colors.textSecondary, paddingBottom: 4 },
  tabIndicator: {
    height: 2, backgroundColor: Colors.primary,
    borderRadius: 1, marginTop: 2,
  },
  errorBanner: {
    backgroundColor: '#ff000022', padding: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.danger,
  },
  errorText: { color: Colors.danger, fontSize: 14, textAlign: 'center' },
  list: { paddingBottom: 80 },
  emptyState: {
    flex: 1, alignItems: 'center', paddingTop: 80, gap: Spacing.md,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  emptyText: { fontSize: 14, color: Colors.textSecondary },
});

export default HomeScreen;