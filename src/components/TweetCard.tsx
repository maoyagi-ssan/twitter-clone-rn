import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Tweet } from '../types';
import { Colors, Spacing } from '../utils/theme';
import { formatCount, formatRelativeTime } from '../utils/format';
import Avatar from './Avatar';

interface TweetCardProps {
  tweet: Tweet;
  onPress?: (tweet: Tweet) => void;
  onLike: (tweetId: string) => void;
  onRetweet: (tweetId: string) => void;
  onBookmark: (tweetId: string) => void;
  onReply?: (tweet: Tweet) => void;
  onAvatarPress?: (userId: string) => void;
}

const TweetCard: React.FC<TweetCardProps> = ({
  tweet,
  onPress,
  onLike,
  onRetweet,
  onBookmark,
  onReply,
  onAvatarPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(tweet)}
      activeOpacity={0.9}
    >
      <TouchableOpacity
        onPress={e => {
          e.stopPropagation();
          onAvatarPress?.(tweet.author.id);
        }}
      >
        <Avatar uri={tweet.author.avatarUrl} size={44} />
      </TouchableOpacity>

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.authorInfo}>
            <Text style={styles.name} numberOfLines={1}>
              {tweet.author.name}
            </Text>
            {tweet.author.isVerified && (
              <FontAwesome name="check-circle" size={14} color={Colors.primary} style={styles.verifiedIcon} />
            )}
            <Text style={styles.username} numberOfLines={1}>
              @{tweet.author.username}
            </Text>
          </View>
          <Text style={styles.time}>
            {formatRelativeTime(tweet.createdAt)}
          </Text>
        </View>

        {/* Tweet content */}
        <Text style={styles.tweetText}>{tweet.content}</Text>

        {/* Images */}
        {tweet.imageUrls && tweet.imageUrls.length > 0 && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: tweet.imageUrls[0] }}
              style={styles.tweetImage}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions} onStartShouldSetResponder={() => true}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onReply?.(tweet)}
          >
            <FontAwesome name="comment-o" size={18} color={Colors.textSecondary} />
            {tweet.repliesCount > 0 && (
              <Text style={[styles.actionCount, { color: Colors.textSecondary }]}>
                {formatCount(tweet.repliesCount)}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onRetweet(tweet.id)}
          >
            <FontAwesome
              name="retweet"
              size={18}
              color={tweet.isRetweeted ? Colors.retweet : Colors.textSecondary}
            />
            {tweet.retweetsCount > 0 && (
              <Text style={[styles.actionCount, { color: tweet.isRetweeted ? Colors.retweet : Colors.textSecondary }]}>
                {formatCount(tweet.retweetsCount)}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onLike(tweet.id)}
          >
            <FontAwesome
              name={tweet.isLiked ? 'heart' : 'heart-o'}
              size={18}
              color={tweet.isLiked ? Colors.like : Colors.textSecondary}
            />
            {tweet.likesCount > 0 && (
              <Text style={[styles.actionCount, { color: tweet.isLiked ? Colors.like : Colors.textSecondary }]}>
                {formatCount(tweet.likesCount)}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {}}
          >
            <FontAwesome name="bar-chart" size={18} color={Colors.textSecondary} />
            {tweet.viewsCount > 0 && (
              <Text style={[styles.actionCount, { color: Colors.textSecondary }]}>
                {formatCount(tweet.viewsCount)}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onBookmark(tweet.id)}
          >
            <FontAwesome
              name={tweet.isBookmarked ? 'bookmark' : 'bookmark-o'}
              size={18}
              color={tweet.isBookmarked ? Colors.primary : Colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  verifiedIcon: {
    marginLeft: 2,
  },
  username: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  time: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginLeft: Spacing.xs,
  },
  tweetText: {
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  tweetImage: {
    width: '100%',
    height: 200,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  actionCount: {
    fontSize: 13,
    fontWeight: '500',
  },
});

export default memo(TweetCard);