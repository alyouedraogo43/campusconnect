import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnnouncementCategory } from '../../types/database';
import { fetchAnnouncements } from './service';

export const useAnnouncements = (category: AnnouncementCategory | '', publishedOnly = true) =>
  useQuery({
    queryKey: ['announcements', category, publishedOnly],
    queryFn: () => fetchAnnouncements(category, publishedOnly),
  });

export function useAnnouncementAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['announcements'] }),
  });
}
