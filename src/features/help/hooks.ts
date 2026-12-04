import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { HelpCategory } from '../../types/database';
import { fetchOpenFlags, fetchPost, fetchPosts } from './service';

export const usePosts = (category: HelpCategory | '', search: string) =>
  useQuery({ queryKey: ['help', 'list', category, search], queryFn: () => fetchPosts(category, search) });
export const usePost = (id: string) => useQuery({ queryKey: ['help', 'post', id], queryFn: () => fetchPost(id) });
export const useOpenFlags = () => useQuery({ queryKey: ['help', 'flags'], queryFn: fetchOpenFlags });

export function useHelpAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['help'] }),
  });
}
