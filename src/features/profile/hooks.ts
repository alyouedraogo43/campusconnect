import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ProfileValues } from './schema';
import { fetchCampuses, updateProfile } from './service';

export const useCampuses = () => useQuery({ queryKey: ['campuses'], queryFn: fetchCampuses });

export function useCampusName(id: string | null) {
  const campuses = useCampuses();
  return campuses.data?.find((campus) => campus.id === id)?.name ?? null;
}

export function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ProfileValues) => updateProfile(userId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['account', userId] }),
  });
}
