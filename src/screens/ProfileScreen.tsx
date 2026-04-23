import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Tweet } from '../types';
import { Colors, Spacing } from '../utils/theme';
import TweetCard from '../components/TweetCard';
import Avatar from '../components/Avatar';
import { formatCount } from '../utils/format';
import { useTweetStore } from '../store/tweetStore';
import { useAuthStore } from '../store/authStore';
import { useUserStore } from '../store/userStore';
import { useNavigation } from '@react-navigation/native';

type ProfileTab = 'tweets' | 'replies' | 'media' | 'likes';

const ProfileScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('tweets');
  const { tweets, toggleLike, toggleRetweet, toggleBookmark } = useTweetStore();
  const { logout } = useAuthStore();
  const { profile, isLoading } = useUserStore();
  const navigation = useNavigation<any>();

  const handleLogout = () => {
    Alert.alert('ログアウト', 'ログアウトしますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: 'ログアウト', style: 'destructive', onPress: logout },
    ]);
  };

  // 自分のツイートのみ表示（Firebase UIDで絞り込む）
  const myTweets = tweets.filter(t => t.author.id === profile?.id);
  const mediaTweets = myTweets.filter(t => t.imageUrls && t.imageUrls.length > 0);
  const likedTweets = tweets.filter(t => t.isLiked);

  const getTabTweets = (): Tweet[] => {
    switch (activeTab) {
      case 'tweets':  return myTweets;
      case 'replies': return myTweets;
      case 'media':   return mediaTweets;
      case 'likes':   return likedTweets;
    }
  };

  const TABS: { key: ProfileTab; label: string }[] = [
    { key: 'tweets',  label: 'ツイート' },
    { key: 'replies', label: '返信' },
    { key: 'media',   label: 'メディア' },
    { key: 'likes',   label: 'いいね' },
  ];

  if (isLoading || !profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size={36} color={Colors.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  const renderHeader = () => (
    <View>
      <View style={styles.banner} />
      <View style={styles.profileSection}>
        {/* アバター */}
        <View style={styles.avatarWrapper}>
          <Avatar uri={profile.avatarUrl} size={80} />
        </View>

        {/* ボタン */}
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('EditProfile')}>
            <Text style={styles.editButtonText}>プロフィールを編集</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>ログアウト</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.displayName}>{profile.name}</Text>
        <Text style={styles.handle}>@{profile.username}</Text>
        {profile.bio ? (
          <Text style={styles.bio}>{profile.bio}</Text>
        ) : null}

        <View style={styles.joinedRow}>
          <Text style={styles.joinedText}>📅 {profile.joinedDate}に参加</Text>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(profile.followingCount)}</Text>
            <Text style={styles.statLabel}> フォロー中</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(profile.followersCount)}</Text>
            <Text style={styles.statLabel}> フォロワー</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.stat}>
            <Text style={styles.statNumber}>{formatCount(myTweets.length)}</Text>
            <Text style={styles.statLabel}> ツイート</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabs}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            {activeTab === tab.key && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={getTabTweets()}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {activeTab === 'likes' ? 'まだいいねしたツイートはありません' : 'まだツイートはありません'}
            </Text>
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
  banner: { height: 120, backgroundColor: Colors.primary, opacity: 0.3 },
  profileSection: {
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  avatarWrapper: { marginTop: -40, marginBottom: Spacing.sm },
  headerButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: -Spacing.xxl,
    marginBottom: Spacing.md,
  },
  editButton: {
    borderWidth: 1.5, borderColor: Colors.textSecondary, borderRadius: 20,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  editButtonText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 13 },
  logoutButton: {
    borderWidth: 1.5, borderColor: Colors.danger, borderRadius: 20,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  logoutButtonText: { color: Colors.danger, fontWeight: '700', fontSize: 13 },
  displayName: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  handle: { fontSize: 15, color: Colors.textSecondary, marginTop: 2 },
  bio: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, marginTop: Spacing.sm },
  joinedRow: { marginTop: Spacing.sm },
  joinedText: { fontSize: 14, color: Colors.textSecondary },
  statsRow: { flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.lg },
  stat: { flexDirection: 'row' },
  statNumber: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  statLabel: { fontSize: 15, color: Colors.textSecondary },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, position: 'relative' },
  tabText: { fontSize: 15, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '700' },
  tabIndicator: {
    position: 'absolute', bottom: 0, height: 3, width: 40,
    backgroundColor: Colors.primary, borderRadius: 2,
  },
  emptyState: { padding: Spacing.xxl, alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
});

export default ProfileScreen;