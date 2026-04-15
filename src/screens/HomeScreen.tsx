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
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Tweet } from '../types';
import { Colors, Spacing } from '../utils/theme';
import TweetCard from '../components/TweetCard';
import ComposeButton from '../components/ComposeButton';
import ComposeModal from '../components/ComposeModal';
import { useTweetStore } from '../store/tweetStore';
import { CURRENT_USER } from '../data/mockData';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const {
    tweets, isLoading, isRefreshing, error,
    fetchTweets, refreshTweets, toggleLike, toggleRetweet, toggleBookmark, addTweet,
  } = useTweetStore();

  const [composeVisible, setComposeVisible] = useState(false);
  const [replyTweet, setReplyTweet] = useState<Tweet | undefined>();

  useEffect(() => { fetchTweets(); }, []);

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
      <View style={styles.header}>
        <Image source={{ uri: CURRENT_USER.avatarUrl }} style={styles.headerAvatar} />
        <View style={styles.headerTabs}>
          <Text style={styles.headerTabActive}>おすすめ</Text>
          <Text style={styles.headerTab}>フォロー中</Text>
        </View>
        <FontAwesome name="magic" size={20} color={Colors.textPrimary} />
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <FlatList
        data={tweets}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refreshTweets} tintColor={Colors.primary} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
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
    fontSize: 16, fontWeight: '700', color: Colors.textPrimary,
    borderBottomWidth: 2, borderBottomColor: Colors.primary, paddingBottom: 4,
  },
  headerTab: { fontSize: 16, color: Colors.textSecondary },
  errorBanner: {
    backgroundColor: '#ff000022', padding: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.danger,
  },
  errorText: { color: Colors.danger, fontSize: 14, textAlign: 'center' },
  list: { paddingBottom: 80 },
});

export default HomeScreen;