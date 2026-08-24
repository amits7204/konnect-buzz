import { create } from 'zustand';
import { likePost, savePost } from '../api/mockApi';
import { Post } from '../types';

interface PostsState {
  /** Normalized post storage — this is the single source of truth for post
   * state (like/save/counts). Both the feed and the detail screen read the
   * same entry by id, so there is never a second, drifting copy to sync. */
  posts: Record<string, Post>;
  /** Ordered id list(s) live in the feed/query layer, not here — this store
   * only owns per-post state. */
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  upsertMany: (posts: Post[]) => void;
  lastActionError: string | null;
  dismissActionError: () => void;
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: {},
  lastActionError: null,

  upsertMany: (incoming) =>
    set((state) => {
      const next = { ...state.posts };
      for (const post of incoming) {
        // Never let a fresh fetch clobber optimistic/local like-save state
        // for a post we've already seen (e.g. re-fetching an earlier page).
        const existing = next[post.id];
        next[post.id] = existing ? { ...post, isLiked: existing.isLiked, isSaved: existing.isSaved, likeCount: existing.likeCount } : post;
      }
      return { posts: next };
    }),

  toggleLike: (postId) => {
    const current = get().posts[postId];
    if (!current) return;

    const previous = current;
    const next: Post = {
      ...current,
      isLiked: !current.isLiked,
      likeCount: current.likeCount + (current.isLiked ? -1 : 1),
    };

    set((state) => ({ posts: { ...state.posts, [postId]: next } }));

    likePost(postId, next.isLiked).catch(() => {
      set((state) => ({
        posts: { ...state.posts, [postId]: previous },
        lastActionError: 'Couldn’t update like — restored.',
      }));
    });
  },

  toggleSave: (postId) => {
    const current = get().posts[postId];
    if (!current) return;

    const previous = current;
    const next: Post = { ...current, isSaved: !current.isSaved };

    set((state) => ({ posts: { ...state.posts, [postId]: next } }));

    savePost(postId, next.isSaved).catch(() => {
      set((state) => ({
        posts: { ...state.posts, [postId]: previous },
        lastActionError: 'Couldn’t update save — restored.',
      }));
    });
  },

  dismissActionError: () => set({ lastActionError: null }),
}));

/** Selector hook for a single post — components that use this only
 * re-render when *that* post's slice of state changes, not on every
 * store update (e.g. another card's like). Key to keeping list scroll
 * smooth under frequent interaction. */
export function usePost(postId: string): Post | undefined {
  return usePostsStore((state) => state.posts[postId]);
}
