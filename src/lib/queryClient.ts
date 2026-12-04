import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  // 'always' : hors ligne, on affiche une erreur au lieu d'attendre sans fin.
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 2, networkMode: 'always' },
    mutations: { networkMode: 'always' },
  },
});
