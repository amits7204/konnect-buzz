import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionBar } from '../components/ActionBar';
import { ActionErrorToast } from '../components/ActionErrorToast';
import { Avatar } from '../components/Avatar';
import { PostImage } from '../components/PostImage';
import { useComments } from '../hooks/useComments';
import { usePost, usePostsStore } from '../store/usePostsStore';
import { Comment } from '../types';
import { RootStackParamList } from '../navigation/types';
import { formatRelativeTime } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;

function CommentRow({ comment }: { comment: Comment }) {
  return (
    <View style={styles.commentRow}>
      <Avatar uri={comment.author.avatarUrl} size={28} />
      <View style={styles.commentBody}>
        <Text style={styles.commentAuthor}>
          {comment.author.name} <Text style={styles.commentTime}>· {formatRelativeTime(comment.createdAt)}</Text>
        </Text>
        <Text style={styles.commentText}>{comment.text}</Text>
      </View>
    </View>
  );
}

export function PostDetailScreen({ route, navigation }: Props) {
  const { postId } = route.params;
  // Reads the same normalized entry the feed uses, so a like/save made here
  // is instantly reflected back on the feed on return — no refetch, no
  // duplicate state to reconcile.
  const post = usePost(postId);
  const toggleLike = usePostsStore((state) => state.toggleLike);
  const toggleSave = usePostsStore((state) => state.toggleSave);
  const { data: comments, isLoading, isError, refetch, isRefetching } = useComments(postId);

  const handleLike = useCallback(() => toggleLike(postId), [toggleLike, postId]);
  const handleSave = useCallback(() => toggleSave(postId), [toggleSave, postId]);
  const handleShare = useCallback(() => {
    if (!post) return;
    Share.share({
      message: `${post.text}${post.location ? `\n📍 ${post.location}` : ''}\n\nShared from Konnect Buzz`,
    });
  }, [post]);
  const noopComment = useCallback(() => {}, []);

  if (!post) {
    return (
      <SafeAreaView style={styles.center} edges={['top']}>
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  const header = (
    <View>
      <View style={styles.authorRow}>
        <Avatar uri={post.author.avatarUrl} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={styles.authorName}>{post.author.name}</Text>
          <Text style={styles.meta}>
            {post.location ? `${post.location} · ` : ''}
            {formatRelativeTime(post.createdAt)}
          </Text>
        </View>
      </View>

      <Text style={styles.text}>{post.text}</Text>
      {post.imageUrl ? <PostImage uri={post.imageUrl} aspectRatio={post.imageAspectRatio ?? 1} /> : null}

      <ActionBar
        post={post}
        onToggleLike={handleLike}
        onToggleSave={handleSave}
        onComment={noopComment}
        onShare={handleShare}
      />

      <View style={styles.commentsHeader}>
        <Text style={styles.commentsTitle}>Comments</Text>
      </View>

      {isLoading ? <ActivityIndicator style={styles.commentsLoading} /> : null}
      {isError ? (
        <View style={styles.commentsError}>
          <Text style={styles.commentsErrorText}>Couldn’t load comments.</Text>
          <Pressable onPress={() => refetch()} accessibilityRole="button">
            <Text style={styles.retryText}>{isRefetching ? 'Retrying…' : 'Retry'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
      <View style={styles.navBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <Text style={styles.backText}>‹ Back</Text>
        </Pressable>
      </View>
      <FlatList
        data={comments ?? []}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <CommentRow comment={item} />}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
      />
      <ActionErrorToast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#ffffff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navBar: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  backText: { fontSize: 16, color: '#111827', fontWeight: '600' },
  listContent: { paddingBottom: 32 },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  authorName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  meta: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  text: { fontSize: 15, color: '#1f2937', paddingHorizontal: 14, paddingBottom: 10, lineHeight: 21 },
  commentsHeader: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 6 },
  commentsTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  commentsLoading: { marginTop: 12 },
  commentsError: { paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
  commentsErrorText: { color: '#b91c1c', fontSize: 13 },
  retryText: { color: '#2563eb', fontSize: 13, fontWeight: '600' },
  commentRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  commentBody: { flex: 1 },
  commentAuthor: { fontSize: 13, fontWeight: '600', color: '#111827' },
  commentTime: { fontWeight: '400', color: '#9ca3af' },
  commentText: { fontSize: 13, color: '#374151', marginTop: 2, lineHeight: 18 },
});
