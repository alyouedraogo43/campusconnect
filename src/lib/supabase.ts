import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && key);

// Valeurs de remplacement : App affiche l'écran de configuration avant tout appel réseau.
export const supabase = createClient<Database>(url || 'http://localhost', key || 'non-configure');
