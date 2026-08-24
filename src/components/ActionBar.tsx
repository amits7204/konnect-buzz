import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Post } from '../types';
import { formatCount } from '../utils/format';

interface Props {
  post: Post;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onComment: () => void;
  onShare: () => void;
}

function ActionBarBase({ post, onToggleLike, onToggleSave, onComment, onShare }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.leftGroup}>
        <Pressable
          hitSlop={10}
          onPress={onToggleLike}
          accessibilityRole="button"
          accessibilityLabel={post.isLiked ? 'Unlike post' : 'Like post'}
          style={styles.item}
        >
          <Text style={[styles.icon, post.isLiked && styles.iconActive]}>{post.isLiked ? '♥' : '♡'}</Text>
          <Text style={styles.count}>{formatCount(post.likeCount)}</Text>
        </Pressable>

        <Pressable
          hitSlop={10}
          onPress={onComment}
          accessibilityRole="button"
          accessibilityLabel="View comments"
          style={styles.item}
        >
          <Text style={styles.icon}>💬</Text>
          <Text style={styles.count}>{formatCount(post.commentCount)}</Text>
        </Pressable>

        <Pressable
          hitSlop={10}
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel="Share post"
          style={styles.item}
        >
          <Text style={styles.icon}>↗</Text>
        </Pressable>
      </View>

      <Pressable
        hitSlop={10}
        onPress={onToggleSave}
        accessibilityRole="button"
        accessibilityLabel={post.isSaved ? 'Remove bookmark' : 'Save post'}
      >
        <Text style={[styles.icon, post.isSaved && styles.iconActiveSave]}>{post.isSaved ? '🔖' : '🏷️'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 20,
    color: '#374151',
  },
  iconActive: {
    color: '#ef4444',
  },
  iconActiveSave: {
    color: '#f59e0b',
  },
  count: {
    fontSize: 13,
    color: '#374151',
    fontVariant: ['tabular-nums'],
  },
});

// Custom comparator: only the fields ActionBar actually renders should
// trigger a re-render, so an unrelated store update to this same post
// object (rare, but keeps intent explicit) can't cause extra work.
function areEqual(prev: Props, next: Props) {
  return (
    prev.post.isLiked === next.post.isLiked &&
    prev.post.isSaved === next.post.isSaved &&
    prev.post.likeCount === next.post.likeCount &&
    prev.post.commentCount === next.post.commentCount
  );
}

export const ActionBar = React.memo(ActionBarBase, areEqual);
