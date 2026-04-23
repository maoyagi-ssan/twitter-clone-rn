import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing } from '../utils/theme';
import Avatar from '../components/Avatar';
import TweetCard from '../components/TweetCard';
import { MOCK_USERS } from '../data/mockData';
import { formatCount } from '../utils/format';
import { useTweetStore } from '../store/tweetStore';
import { useFollowStore } from '../store/followStore';

const TRENDING_TOPICS = [
  { id: '1', category: 'テクノロジー', tag: '#ReactNative', tweets: 12400 },
  { id: '2', category: 'プログラミング', tag: '#TypeScript', tweets: 8900 },
  { id: '3', category: 'モバイル開発', tag: '#Expo', tweets: 5600 },
  { id: '4', category: 'トレンド', tag: '#Flutter', tweets: 21000 },
  { id: '5', category: 'AI', tag: '#ChatGPT', tweets: 89000 },
];

type SearchTab = 'tweets' | 'users';

const SearchScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { tweets, toggleLike, toggleRetweet, toggleBookmark } = useTweetStore();
  const { toggleFollow, isFollowing } = useFollowStore();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('tweets');

  // ツイート検索（本文・ユーザー名で絞り込む）
  const filteredTweets = tweets.filter(t =>
    t.content.toLowerCase().includes(query.toLowerCase()) ||
    t.author.name.toLowerCase().includes(query.toLowerCase()) ||
    t.author.username.toLowerCase().includes(query.toLowerCase())
  );

  // ユーザー検索
  const filteredUsers = MOCK_USERS.filter(
    user =>
      user.name.toLowerCase().includes(query.toLowerCase()) ||
      user.username.toLowerCase().includes(query.toLowerCase()),
  );

  const isSearching = query.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 検索バー */}
      <View style={styles.searchBar}>
        <FontAwesome name="search" size={14} color={Colors.textSecondary} />
        <TextInput
          style={styles.input}
          placeholder="ツイート・ユーザーを検索"
          placeholderTextColor={Colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <FontAwesome name="times-circle" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {isSearching ? (
        <>
          {/* 検索タブ */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={styles.tab}
              onPress={() => setActiveTab('tweets')}
            >
              <Text style={[styles.tabText, activeTab === 'tweets' && styles.tabTextActive]}>
                ツイート
              </Text>
              {activeTab === 'tweets' && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tab}
              onPress={() => setActiveTab('users')}
            >
              <Text style={[styles.tabText, activeTab === 'users' && styles.tabTextActive]}>
                ユーザー
              </Text>
              {activeTab === 'users' && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          </View>

          {/* 検索結果 */}
          {activeTab === 'tweets' ? (
            <FlatList
              data={filteredTweets}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TweetCard
                  tweet={item}
                  onPress={tweet => navigation.navigate('TweetDetail', { tweetId: tweet.id })}
                  onLike={toggleLike}
                  onRetweet={toggleRetweet}
                  onBookmark={toggleBookmark}
                />
              )}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <FontAwesome name="search" size={40} color={Colors.textSecondary} />
                  <Text style={styles.emptyTitle}>「{query}」の検索結果なし</Text>
                  <Text style={styles.emptyText}>別のキーワードで試してみてください</Text>
                </View>
              }
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <FlatList
              data={filteredUsers}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.userRow}
                  onPress={() => navigation.navigate('UserProfile', { userId: item.id })}
                >
                  <Avatar uri={item.avatarUrl} size={44} />
                  <View style={styles.userInfo}>
                    <View style={styles.userNameRow}>
                      <Text style={styles.userName}>{item.name}</Text>
                      {item.isVerified && (
                        <FontAwesome name="check-circle" size={14} color={Colors.primary} />
                      )}
                    </View>
                    <Text style={styles.userHandle}>@{item.username}</Text>
                    <Text style={styles.userBio} numberOfLines={1}>{item.bio}</Text>
                  </View>
                  <TouchableOpacity
                  style={[styles.followButton, isFollowing(item.id) && styles.followingButton]}
                  onPress={() => toggleFollow(item.id)}
                >
                  <Text style={[styles.followText, isFollowing(item.id) && styles.followingText]}>
                    {isFollowing(item.id) ? 'フォロー中' : 'フォロー'}
                  </Text>
                </TouchableOpacity>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <FontAwesome name="user" size={40} color={Colors.textSecondary} />
                  <Text style={styles.emptyTitle}>「{query}」のユーザーなし</Text>
                  <Text style={styles.emptyText}>別のキーワードで試してみてください</Text>
                </View>
              }
              showsVerticalScrollIndicator={false}
            />
          )}
        </>
      ) : (
        /* トレンド */
        <FlatList
          data={TRENDING_TOPICS}
          keyExtractor={item => item.id}
          ListHeaderComponent={<Text style={styles.sectionTitle}>トレンド</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.trendRow}
              onPress={() => setQuery(item.tag)}
            >
              <View>
                <Text style={styles.trendCategory}>{item.category}</Text>
                <Text style={styles.trendTag}>{item.tag}</Text>
                <Text style={styles.trendCount}>{formatCount(item.tweets)} ツイート</Text>
              </View>
              <FontAwesome name="ellipsis-h" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: Spacing.lg, borderRadius: 20,
    paddingHorizontal: Spacing.md, height: 40, gap: Spacing.sm,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15 },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.md, position: 'relative',
  },
  tabText: { fontSize: 15, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '700' },
  tabIndicator: {
    position: 'absolute', bottom: 0, height: 3, width: 40,
    backgroundColor: Colors.primary, borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 20, fontWeight: '800', color: Colors.textPrimary,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  trendRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  trendCategory: { fontSize: 13, color: Colors.textSecondary },
  trendTag: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginVertical: 2 },
  trendCount: { fontSize: 13, color: Colors.textSecondary },
  userRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border, gap: Spacing.md,
  },
  userInfo: { flex: 1 },
  userNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  userName: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  userHandle: { fontSize: 14, color: Colors.textSecondary },
  userBio: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  followButton: {
    borderWidth: 1.5, borderColor: Colors.textPrimary, borderRadius: 20,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
  },
  followingButton: { borderColor: Colors.border },
  followText: { color: Colors.textPrimary, fontWeight: '700', fontSize: 14 },
  followingText: { color: Colors.textSecondary },
  emptyState: { padding: Spacing.xxl, alignItems: 'center', gap: Spacing.md },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  emptyText: { fontSize: 14, color: Colors.textSecondary },
});

export default SearchScreen;