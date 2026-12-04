import type { Session } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';
import type { ProfileRow, Role } from '../../types/database';

export type AuthState = {
  loading: boolean;
  error: boolean;
  session: Session | null;
  profile: ProfileRow | null;
  role: Role | null;
  /** Site administré ; null = administrateur général (ou compte non administrateur). */
  adminCampusId: string | null;
  retry: () => void;
};

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return value;
}
