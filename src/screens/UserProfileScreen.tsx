import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Spacing } from '../utils/theme';
import { Tweet } from '../types';
import TweetCard from '../components/TweetCard';
import Avatar from '../components/Avatar';
import { MOCK_USERS, CURRENT_USER } from '../data/mockData';
import { formatCount } from '../utils/format';
import { useTweetStore } from '../store/tweetStore';
import { useFollowStore } from '../store/followStore';

type UserProfileRouteProp = RouteProp<{ UserProfile: { userId: string } }, 'UserProfile'>;

const UserProfileScreen: React.FC = () => {
  const route = useRoute<UserProfileRouteProp>();
  const navigation = useNavigation();
  const { tweets, toggleLike, toggleRetweet, toggleBookmark } = useTweetStore();
  const { toggleFollow, isFollowing } = useFollowStore();

  const user = route.params.userId === CURRENT_USER.id
    ? CURRENT_USER
    : MOCK_USERS.find(u => u.id === route.params.userId);

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>ユーザーが見つかりません</Text>
        </View>
      </SafeAreaView>
    );
  }

  const userTweets = tweets.filter(t => t.author.id === user.id);

  const renderHeader = () => (
    <View>
      <View style={styles.banner} />
      <View style={styles.profileSection}>
        <View style={styles.avatarRow}>
          <Avatar uri={user.avatarUrl} size={72} />
          <TouchableOpacity
            style={[styles.followButton, isFollowing(user.id) && styles.followingButton]}
            onPress={() => toggleFollow(user.id)}
          >
            <Text style={[styles.followText, isFollowing(user.id) && styles.followingText]}>
              {isFollowing(user.id) ? 'フォロー中' : 'フォロー'}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.displayName}>{user.name}</Text>
        <Text style={styles.handle}>@{user.username}</Text>
        <Text style={styles.bio}>{user.bio}</Text>
        <View style={styles.statsRow}>
          <Text style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(user.followingCount)}</Text>
            <Text style={styles.statLabel}> フォロー中</Text>
          </Text>
          <Text style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(user.followersCount)}</Text>
            <Text style={styles.statLabel}> フォロワー</Text>
          </Text>
        </View>
      </View>
      <View style={styles.tweetsHeader}>
        <Text style={styles.tweetsTitle}>ツイート</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <FontAwesome name="arrow-left" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerName}>{user.name}</Text>
          <Text style={styles.headerCount}>{formatCount(user.tweetsCount)} ツイート</Text>
        </View>
      </View>
      <FlatList
        data={userTweets}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>まだツイートはありません</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TweetCard
            tweet={item}
            onLike={toggleLike}
            onRetweet={toggleRetweet}
            onBookmark={toggleBookmark}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    gap: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  backButton: { padding: 4 },
  headerName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  headerCount: { fontSize: 13, color: Colors.textSecondary },
  banner: { height: 100, backgroundColor: Colors.primary, opacity: 0.3 },
  profileSection: {
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  avatarRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    marginTop: -36, marginBottom: Spacing.md,
  },
  followButton: {
    borderWidth: 1.5, borderColor: Colors.textSecondary,
    borderRadius: 20, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  followingButton: { borderColor: Colors.border },
  followText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 13 },
  followingText: { color: Colors.textSecondary },
  displayName: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  handle: { fontSize: 15, color: Colors.textSecondary, marginTop: 2 },
  bio: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, marginTop: Spacing.sm },
  statsRow: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.md },
  stat: { fontSize: 14 },
  statNumber: { color: Colors.textPrimary, fontWeight: '700' },
  statLabel: { color: Colors.textSecondary },
  tweetsHeader: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  tweetsTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  empty: { padding: Spacing.xxl, alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
  notFound: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFoundText: { color: Colors.textSecondary, fontSize: 16 },
});

export default UserProfileScreen;