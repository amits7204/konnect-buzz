import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { fetchFeedPage } from '../api/mockApi';
import { usePostsStore } from '../store/usePostsStore';

export function useFeedQuery() {
  const upsertMany = usePostsStore((state) => state.upsertMany);

  const query = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam, signal }) => fetchFeedPage(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 60_000,
  });

  // Feed newly-fetched pages into the normalized post store as they arrive.
  useEffect(() => {
    if (!query.data) return;
    const lastPage = query.data.pages[query.data.pages.length - 1];
    if (lastPage) upsertMany(lastPage.posts);
  }, [query.data, upsertMany]);

  const postIds = useMemo(
    () => query.data?.pages.flatMap((page) => page.posts.map((p) => p.id)) ?? [],
    [query.data]
  );

  return { ...query, postIds };
}
