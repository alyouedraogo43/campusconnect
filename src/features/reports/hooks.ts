import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { countMyReports, createReport, fetchCategories, fetchMyReports, fetchPeople, fetchPhotoUrl, fetchReport, fetchReports, PAGE_SIZE, type ReportFilters } from './service';

export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: fetchCategories });

export const useMyReports = (userId: string) =>
  useInfiniteQuery({
    queryKey: ['reports', 'mine', userId],
    queryFn: ({ pageParam }) => fetchMyReports(userId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === PAGE_SIZE ? pages.length : undefined),
  });

export const useMyReportCounts = (userId: string) =>
  useQuery({ queryKey: ['reports', 'counts', userId], queryFn: () => countMyReports(userId) });

export const useReport = (id: string, enabled: boolean) =>
  useQuery({ queryKey: ['reports', 'detail', id], queryFn: () => fetchReport(id), enabled });

export const usePhotoUrl = (path: string | null | undefined) =>
  useQuery({
    queryKey: ['report-photo', path],
    queryFn: () => fetchPhotoUrl(path!),
    enabled: Boolean(path),
    staleTime: 50 * 60_000, // L'URL signée expire au bout d'une heure.
  });

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });
}

export const useReports = (filters: ReportFilters) =>
  useInfiniteQuery({
    queryKey: ['reports', 'all', filters],
    queryFn: ({ pageParam }) => fetchReports(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === PAGE_SIZE ? pages.length : undefined),
  });

export const usePeople = (reportId: string, enabled: boolean) =>
  useQuery({ queryKey: ['reports', 'people', reportId], queryFn: () => fetchPeople(reportId), enabled });

/** Action de traitement : rafraîchit dossiers, compteurs et statistiques. */
export function useReportAction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: () => Promise<void>) => action(),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });
}
