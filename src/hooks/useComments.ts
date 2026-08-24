import { useQuery } from '@tanstack/react-query';
import { fetchComments } from '../api/mockApi';

export function useComments(postId: string) {
  return useQuery({
    queryKey: ['comments', postId],
    queryFn: () => fetchComments(postId),
    staleTime: 60_000,
  });
}
