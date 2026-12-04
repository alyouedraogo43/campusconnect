import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchNotifications, markRead } from './service';

// Relecture chaque minute : pas de connexion temps réel permanente.
export const useNotifications = (enabled = true) =>
  useQuery({ queryKey: ['notifications'], queryFn: fetchNotifications, enabled, refetchInterval: 60_000 });

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
