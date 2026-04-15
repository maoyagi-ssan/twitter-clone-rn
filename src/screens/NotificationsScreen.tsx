import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Notification } from '../types';
import { Colors, Spacing } from '../utils/theme';
import Avatar from '../components/Avatar';
import { formatRelativeTime } from '../utils/format';
import { MOCK_NOTIFICATIONS } from '../data/mockData';

const notificationIcon = (type: Notification['type']) => {
  switch (type) {
    case 'like': return <FontAwesome name="heart" size={18} color={Colors.like} />;
    case 'retweet': return <FontAwesome name="retweet" size={18} color={Colors.retweet} />;
    case 'follow': return <FontAwesome name="user-plus" size={18} color={Colors.primary} />;
    case 'reply': return <FontAwesome name="comment" size={18} color={Colors.primary} />;
    case 'mention': return <FontAwesome name="at" size={18} color={Colors.primary} />;
  }
};

const notificationText = (n: Notification): string => {
  const name = n.actor.name;
  switch (n.type) {
    case 'like': return `${name}さんがいいねしました`;
    case 'retweet': return `${name}さんがリツイートしました`;
    case 'follow': return `${name}さんにフォローされました`;
    case 'reply': return `${name}さんが返信しました`;
    case 'mention': return `${name}さんがメンションしました`;
  }
};

const NotificationsScreen: React.FC = () => (
  <SafeAreaView style={styles.container}>
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>通知</Text>
      </View>
      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.row, !item.isRead && styles.unread]}>
            <View style={styles.iconContainer}>
              {notificationIcon(item.type)}
            </View>
            <View style={styles.content}>
              <Avatar uri={item.actor.avatarUrl} size={36} />
              <View style={styles.textContent}>
                <Text style={styles.message}>{notificationText(item)}</Text>
                {item.tweet && (
                  <Text style={styles.tweetPreview} numberOfLines={1}>
                    {item.tweet.content}
                  </Text>
                )}
                <Text style={styles.time}>{formatRelativeTime(item.createdAt)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  row: {
    flexDirection: 'row', padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
  },
  unread: { backgroundColor: '#0d1926' },
  iconContainer: { width: 36, alignItems: 'center', marginRight: Spacing.md },
  content: { flex: 1, flexDirection: 'row', gap: Spacing.md },
  textContent: { flex: 1 },
  message: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  tweetPreview: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  time: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
});

export default NotificationsScreen;
