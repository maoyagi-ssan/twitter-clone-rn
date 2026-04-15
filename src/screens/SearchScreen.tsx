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
import { Colors, Spacing } from '../utils/theme';
import Avatar from '../components/Avatar';
import { MOCK_USERS } from '../data/mockData';
import { formatCount } from '../utils/format';

const TRENDING_TOPICS = [
  { id: '1', category: 'テクノロジー', tag: '#ReactNative', tweets: 12400 },
  { id: '2', category: 'プログラミング', tag: '#TypeScript', tweets: 8900 },
  { id: '3', category: 'モバイル開発', tag: '#Expo', tweets: 5600 },
  { id: '4', category: 'トレンド', tag: '#Flutter', tweets: 21000 },
  { id: '5', category: 'AI', tag: '#ChatGPT', tweets: 89000 },
];

const SearchScreen: React.FC = () => {
  const [query, setQuery] = useState('');
  const [followStates, setFollowStates] = useState<Record<string, boolean>>(
    Object.fromEntries(MOCK_USERS.map(u => [u.id, u.isFollowing]))
  );

  const toggleFollow = (userId: string) => {
    setFollowStates(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const filteredUsers = MOCK_USERS.filter(
    user =>
      user.name.toLowerCase().includes(query.toLowerCase()) ||
      user.username.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.searchBar}>
        <FontAwesome name="search" size={14} color={Colors.textSecondary} />
        <TextInput
          style={styles.input}
          placeholder="検索"
          placeholderTextColor={Colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <FontAwesome name="times-circle" size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {query.length > 0 ? (
        <FlatList
          data={filteredUsers}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.userRow}>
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
                style={[styles.followButton, followStates[item.id] && styles.followingButton]}
                onPress={() => toggleFollow(item.id)}
              >
                <Text style={[styles.followText, followStates[item.id] && styles.followingText]}>
                  {followStates[item.id] ? 'フォロー中' : 'フォロー'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>「{query}」が見つかりません</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={TRENDING_TOPICS}
          keyExtractor={item => item.id}
          ListHeaderComponent={<Text style={styles.sectionTitle}>トレンド</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.trendRow}>
              <View>
                <Text style={styles.trendCategory}>{item.category}</Text>
                <Text style={styles.trendTag}>{item.tag}</Text>
                <Text style={styles.trendCount}>{formatCount(item.tweets)} ツイート</Text>
              </View>
              <FontAwesome name="ellipsis-h" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        />
      )}
</SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    height: 40,
    gap: Spacing.sm,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15 },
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
  emptyState: { padding: Spacing.xxl, alignItems: 'center' },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
});

export default SearchScreen;