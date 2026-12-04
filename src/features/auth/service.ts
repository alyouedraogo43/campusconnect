import { supabase } from '../../lib/supabase';
import { clearDrafts } from '../reports/draft';
import type { RegisterValues } from './schema';

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Renvoie true si l'utilisateur doit confirmer son e-mail avant de se connecter. */
export async function signUp(values: RegisterValues) {
  const { email, password, first_name, last_name, faculty_or_program, study_level, campus_id } = values;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/connexion`,
      data: { first_name, last_name, faculty_or_program, study_level, campus_id },
    },
  });
  if (error) throw error;
  return !data.session;
}

export async function requestPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reinitialisation`,
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

export async function signOut() {
  clearDrafts(); // Téléphone partagé : aucun brouillon ne reste après déconnexion.
  // Portée locale : fonctionne même si le réseau est coupé.
  await supabase.auth.signOut({ scope: 'local' });
}
