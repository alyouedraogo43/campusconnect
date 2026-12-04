import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Role } from '../../types/database';
import { useAuth } from '../auth/context';
import { fetchManagers, fetchReference, fetchStats, fetchUsers, type ReferenceTable } from './service';

export const useStats = () => useQuery({ queryKey: ['reports', 'stats'], queryFn: fetchStats });
export function useManagers(enabled: boolean) {
  const { adminCampusId } = useAuth();
  return useQuery({ queryKey: ['users', 'managers', adminCampusId], queryFn: () => fetchManagers(adminCampusId), enabled });
}
export const useUsers = (search: string, role: Role | '', campusId: string | null) =>
  useQuery({ queryKey: ['users', 'list', search, role, campusId], queryFn: () => fetchUsers(search, role, campusId) });
export const useReference = (table: ReferenceTable) =>
  useQuery({ queryKey: ['reference', table], queryFn: () => fetchReference(table) });

export function useAdminAction(...keys: string[]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    onSettled: () => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}
