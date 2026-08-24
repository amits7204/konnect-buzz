import React, { useCallback } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { usePost, usePostsStore } from '../store/usePostsStore';
import { formatRelativeTime } from '../utils/format';
import { ActionBar } from './ActionBar';
import { Avatar } from './Avatar';
import { PostImage } from './PostImage';

interface Props {
  postId: string;
  onPress: (postId: string) => void;
}

function PostCardBase({ postId, onPress }: Props) {
  // Each card subscribes only to its own post slice. When another card's
  // like/save changes, this selector returns the same reference and the
  // card skips re-rendering — critical for smooth scroll on a long feed.
  const post = usePost(postId);
  const toggleLike = usePostsStore((state) => state.toggleLike);
  const toggleSave = usePostsStore((state) => state.toggleSave);

  const handlePress = useCallback(() => onPress(postId), [onPress, postId]);
  const handleLike = useCallback(() => toggleLike(postId), [toggleLike, postId]);
  const handleSave = useCallback(() => toggleSave(postId), [toggleSave, postId]);
  const handleShare = useCallback(() => {
    if (!post) return;
    Share.share({
      message: `${post.text}${post.location ? `\n📍 ${post.location}` : ''}\n\nShared from Konnect Buzz`,
    });
  }, [post]);

  if (!post) return null;

  return (
    <View style={styles.card}>
      <Pressable onPress={handlePress} style={styles.header}>
        <Avatar uri={post.author.avatarUrl} />
        <View style={styles.headerText}>
          <Text style={styles.authorName}>{post.author.name}</Text>
          <Text style={styles.meta}>
            {post.location ? `${post.location} · ` : ''}
            {formatRelativeTime(post.createdAt)}
          </Text>
        </View>
      </Pressable>

      <Pressable onPress={handlePress}>
        <Text style={styles.text}>{post.text}</Text>
        {post.imageUrl ? <PostImage uri={post.imageUrl} aspectRatio={post.imageAspectRatio ?? 1} /> : null}
      </Pressable>

      <ActionBar
        post={post}
        onToggleLike={handleLike}
        onToggleSave={handleSave}
        onComment={handlePress}
        onShare={handleShare}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerText: {
    flex: 1,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  meta: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 1,
  },
  text: {
    fontSize: 14,
    color: '#1f2937',
    paddingHorizontal: 12,
    paddingBottom: 8,
    lineHeight: 19,
  },
});

// postId is a stable string and onPress is expected to be memoized by the
// parent (useCallback), so a plain memo is enough — this component never
// receives Post data directly, so parent re-renders from unrelated store
// changes don't cascade into remounting every card's internals.
export const PostCard = React.memo(PostCardBase);
