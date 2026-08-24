import { ALL_POSTS, buildComments } from '../data/mockSource';
import { Comment, FeedPage } from '../types';

const PAGE_SIZE = 12;
const NETWORK_DELAY_MS = 650;

// Small, tunable failure rates so the UI's error/retry and optimistic-rollback
// paths are actually reachable during a normal demo, without making every
// action fail.
const FEED_FAILURE_RATE = 0.12;
const ACTION_FAILURE_RATE = 0.15;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeFail(rate: number, message: string) {
  if (Math.random() < rate) {
    throw new Error(message);
  }
}

export async function fetchFeedPage(cursor: number, signal?: AbortSignal): Promise<FeedPage> {
  await delay(NETWORK_DELAY_MS);
  if (signal?.aborted) throw new Error('Aborted');

  maybeFail(FEED_FAILURE_RATE, 'Could not load the feed. Check your connection and try again.');

  const start = cursor;
  const end = Math.min(start + PAGE_SIZE, ALL_POSTS.length);
  const posts = ALL_POSTS.slice(start, end).map((p) => ({ ...p }));
  const nextCursor = end < ALL_POSTS.length ? end : null;

  return { posts, nextCursor };
}

export async function fetchComments(postId: string): Promise<Comment[]> {
  await delay(500);
  maybeFail(0.08, 'Could not load comments.');
  return buildComments(postId);
}

export async function likePost(postId: string, like: boolean): Promise<void> {
  await delay(350);
  maybeFail(ACTION_FAILURE_RATE, `Failed to ${like ? 'like' : 'unlike'} post.`);
}

export async function savePost(postId: string, save: boolean): Promise<void> {
  await delay(350);
  maybeFail(ACTION_FAILURE_RATE, `Failed to ${save ? 'save' : 'unsave'} post.`);
}
