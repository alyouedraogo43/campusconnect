import { supabase } from '../../lib/supabase';
import type { Role } from '../../types/database';

export type ReferenceTable = 'report_categories' | 'campuses';

export async function fetchStats() {
  const { data, error } = await supabase.rpc('admin_stats');
  if (error) throw error;
  return data;
}

export async function fetchManagers(campusId: string | null) {
  const { data, error } = await supabase
    .from('user_roles')
    .select('user_id, profiles(first_name, last_name, is_active, campus_id)')
    .eq('role', 'manager');
  if (error) throw error;
  return data.filter((row) => row.profiles?.is_active && (!campusId || row.profiles.campus_id === campusId));
}

export async function fetchUsers(search: string, role: Role | '', campusId: string | null) {
  let query = supabase
    .from('profiles')
    .select(role ? 'id, first_name, last_name, email, is_active, user_roles!inner(role)' : 'id, first_name, last_name, email, is_active, user_roles(role)');
  if (role) query = query.eq('user_roles.role', role);
  if (campusId) query = query.eq('campus_id', campusId);
  // Caractères qui ont un sens dans la syntaxe du filtre.
  const term = search.replace(/[,()%*\\"]/g, ' ').trim();
  if (term) query = query.or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%`);
  const { data, error } = await query.order('last_name').limit(50).returns<
    { id: string; first_name: string; last_name: string; email: string; is_active: boolean; user_roles: { role: Role } | null }[]
  >();
  if (error) throw error;
  return data;
}

export async function setUserRole(userId: string, role: Role) {
  const { error } = await supabase.rpc('admin_set_role', { p_user_id: userId, p_role: role });
  if (error) throw error;
}

export async function setUserActive(userId: string, active: boolean) {
  const { error } = await supabase.rpc('admin_set_active', { p_user_id: userId, p_active: active });
  if (error) throw error;
}

export async function fetchReference(table: ReferenceTable) {
  const { data, error } = await supabase.from(table).select('id, name, is_active').order('name');
  if (error) throw error;
  return data;
}

export async function addReference(table: ReferenceTable, name: string) {
  const { error } = await supabase.from(table).insert({ name: name.trim() });
  if (error) throw error;
}

export async function updateReference(table: ReferenceTable, id: string, changes: { name?: string; is_active?: boolean }) {
  const { error } = await supabase.from(table).update(changes).eq('id', id).select('id').single();
  if (error) throw error;
}
