import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Role } from '../../types/database';
import { fetchManagers, fetchReference, fetchStats, fetchUsers, type ReferenceTable } from './service';

export const useStats = () => useQuery({ queryKey: ['reports', 'stats'], queryFn: fetchStats });
export const useManagers = (enabled: boolean) => useQuery({ queryKey: ['users', 'managers'], queryFn: fetchManagers, enabled });
export const useUsers = (search: string, role: Role | '') =>
  useQuery({ queryKey: ['users', 'list', search, role], queryFn: () => fetchUsers(search, role) });
export const useReference = (table: ReferenceTable) =>
  useQuery({ queryKey: ['reference', table], queryFn: () => fetchReference(table) });

export function useAdminAction(...keys: string[]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    onSettled: () => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}
