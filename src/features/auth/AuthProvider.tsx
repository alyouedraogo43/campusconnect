import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../../lib/supabase';
import { fetchAccount } from '../profile/service';
import { AuthContext } from './context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Ne pas appeler Supabase dans ce rappel : risque d'interblocage.
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      // Purge des données personnelles en cache à la déconnexion.
      if (event === 'SIGNED_OUT') queryClient.clear();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  const userId = session?.user.id;
  const account = useQuery({
    queryKey: ['account', userId],
    queryFn: () => fetchAccount(userId!),
    enabled: Boolean(userId),
  });

  return (
    <AuthContext.Provider
      value={{
        loading: session === undefined || (Boolean(userId) && account.isPending),
        error: account.isError && !account.data,
        session: session ?? null,
        profile: account.data?.profile ?? null,
        role: account.data?.role ?? null,
        adminCampusId: account.data?.adminCampusId ?? null,
        retry: () => void account.refetch(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
