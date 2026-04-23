import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  SafeAreaView,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { Colors, Spacing } from '../utils/theme';
import { Tweet } from '../types';
import { formatCount, formatFullDate, formatRelativeTime } from '../utils/format';
import { useTweetStore } from '../store/tweetStore';
import { useReplyStore } from '../store/replyStore';
import { useFollowStore } from '../store/followStore';
import { useUserStore } from '../store/userStore';
import Avatar from '../components/Avatar';
import ComposeModal from '../components/ComposeModal';
import { MOCK_TWEETS } from '../data/mockData';

type TweetDetailRouteProp = RouteProp<{ TweetDetail: { tweetId: string } }, 'TweetDetail'>;

const TweetDetailScreen: React.FC = () => {
  const route = useRoute<TweetDetailRouteProp>();
  const navigation = useNavigation();
  const { tweets, toggleLike, toggleRetweet, toggleBookmark, incrementRepliesCount } = useTweetStore();
  const { replies, fetchReplies, addReply, toggleReplyLike } = useReplyStore();
  const { toggleFollow, isFollowing } = useFollowStore();
  const { profile } = useUserStore();
  const [replyVisible, setReplyVisible] = useState(false);

  const tweetId = route.params.tweetId;

  // ツイートをストア→モックの順に探す
  const tweet =
    tweets.find(t => t.id === tweetId) ??
    MOCK_TWEETS.find(t => t.id === tweetId);

  // 返信データの初期化
  useEffect(() => {
    fetchReplies(tweetId);
  }, [tweetId]);

  const tweetReplies = replies[tweetId] ?? [];

  const handleReplySubmit = (content: string, imageUris?: string[]) => {
    addReply(tweetId, content, imageUris);
    incrementRepliesCount(tweetId);
  };

  if (!tweet) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>ツイートが見つかりません</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderHeader = () => (
    <View>
      {/* ヘッダー */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ポスト</Text>
      </View>

      {/* ツイート本文 */}
      <View style={styles.tweetBody}>
        <View style={styles.authorRow}>
          <Avatar uri={tweet.author.avatarUrl} size={48} />
          <View style={styles.authorInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{tweet.author.name}</Text>
              {tweet.author.isVerified && (
                <FontAwesome name="check-circle" size={14} color={Colors.primary} />
              )}
            </View>
            <Text style={styles.username}>@{tweet.author.username}</Text>
          </View>
          {tweet.author.id !== profile?.id && (
            <TouchableOpacity
              style={[styles.followButton, isFollowing(tweet.author.id) && styles.followingButton]}
              onPress={() => toggleFollow(tweet.author.id)}
            >
              <Text style={[styles.followText, isFollowing(tweet.author.id) && styles.followingText]}>
                {isFollowing(tweet.author.id) ? 'フォロー中' : 'フォロー'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.content}>{tweet.content}</Text>

        {tweet.imageUrls && tweet.imageUrls.length > 0 && (
          <Image
            source={{ uri: tweet.imageUrls[0] }}
            style={styles.tweetImage}
            resizeMode="cover"
          />
        )}

        <Text style={styles.timestamp}>{formatFullDate(tweet.createdAt)}</Text>

        <View style={styles.stats}>
          <Text style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(tweet.retweetsCount)}</Text>
            <Text style={styles.statLabel}> リツイート</Text>
          </Text>
          <Text style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(tweet.likesCount)}</Text>
            <Text style={styles.statLabel}> いいね</Text>
          </Text>
          <Text style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(tweetReplies.length)}</Text>
            <Text style={styles.statLabel}> 返信</Text>
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={() => setReplyVisible(true)}>
            <FontAwesome name="comment-o" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => toggleRetweet(tweet.id)}>
            <FontAwesome name="retweet" size={22} color={tweet.isRetweeted ? Colors.retweet : Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => toggleLike(tweet.id)}>
            <FontAwesome name={tweet.isLiked ? 'heart' : 'heart-o'} size={22} color={tweet.isLiked ? Colors.like : Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => toggleBookmark(tweet.id)}>
            <FontAwesome name={tweet.isBookmarked ? 'bookmark' : 'bookmark-o'} size={22} color={tweet.isBookmarked ? Colors.primary : Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.repliesHeader}>
          <Text style={styles.repliesTitle}>
            返信 {tweetReplies.length > 0 ? `(${tweetReplies.length})` : ''}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderReply = ({ item }: { item: Tweet }) => (
    <View style={styles.replyRow}>
      <Avatar uri={item.author.avatarUrl} size={40} />
      <View style={styles.replyContent}>
        <View style={styles.replyAuthorRow}>
          <Text style={styles.replyName}>{item.author.name}</Text>
          <Text style={styles.replyUsername}>@{item.author.username}</Text>
          <Text style={styles.replyTime}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <Text style={styles.replyText}>{item.content}</Text>
        {item.imageUrls && item.imageUrls.length > 0 && (
          <Image source={{ uri: item.imageUrls[0] }} style={styles.replyImage} resizeMode="cover" />
        )}
        <View style={styles.replyActions}>
          <TouchableOpacity style={styles.replyAction}>
            <FontAwesome name="comment-o" size={15} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.replyAction}
            onPress={() => toggleReplyLike(tweetId, item.id)}
          >
            <FontAwesome
              name={item.isLiked ? 'heart' : 'heart-o'}
              size={15}
              color={item.isLiked ? Colors.like : Colors.textSecondary}
            />
            {item.likesCount > 0 && (
              <Text style={[styles.replyActionCount, item.isLiked && { color: Colors.like }]}>
                {item.likesCount}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyReplies}>
      <Text style={styles.emptyText}>まだ返信はありません</Text>
      <TouchableOpacity onPress={() => setReplyVisible(true)}>
        <Text style={styles.emptyAction}>最初に返信する</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tweetReplies}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        renderItem={renderReply}
        showsVerticalScrollIndicator={false}
      />

      <ComposeModal
        visible={replyVisible}
        onClose={() => setReplyVisible(false)}
        onSubmit={handleReplySubmit}
        replyTo={tweet}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
    gap: Spacing.lg,
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  tweetBody: { padding: Spacing.lg },
  authorRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.md,
  },
  authorInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  username: { fontSize: 14, color: Colors.textSecondary },
  followButton: {
    borderWidth: 1.5, borderColor: Colors.textPrimary,
    borderRadius: 20, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  followingButton: { borderColor: Colors.border },
  followText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  followingText: { color: Colors.textSecondary },
  content: { fontSize: 20, color: Colors.textPrimary, lineHeight: 28, marginBottom: Spacing.md },
  tweetImage: { width: '100%', height: 220, borderRadius: 12, marginBottom: Spacing.md },
  timestamp: {
    fontSize: 14, color: Colors.textSecondary, marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  stats: {
    flexDirection: 'row', gap: Spacing.lg, paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  stat: { fontSize: 14 },
  statNumber: { color: Colors.textPrimary, fontWeight: '700' },
  statLabel: { color: Colors.textSecondary },
  actions: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  actionButton: { padding: Spacing.sm },
  repliesHeader: { paddingTop: Spacing.md },
  repliesTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  replyRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border, gap: Spacing.md,
  },
  replyContent: { flex: 1 },
  replyAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  replyName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  replyUsername: { fontSize: 13, color: Colors.textSecondary },
  replyTime: { fontSize: 13, color: Colors.textSecondary, marginLeft: 'auto' },
  replyText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },
  replyImage: { width: '100%', height: 150, borderRadius: 8, marginTop: Spacing.sm },
  replyActions: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm },
  replyAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  replyActionCount: { fontSize: 13, color: Colors.textSecondary },
  emptyReplies: { padding: Spacing.xxl, alignItems: 'center', gap: Spacing.md },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
  emptyAction: { color: Colors.primary, fontSize: 15, fontWeight: '700' },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFoundText: { color: Colors.textSecondary, fontSize: 16 },
});

export default TweetDetailScreen;