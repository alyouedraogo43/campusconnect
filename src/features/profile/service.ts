import { supabase } from '../../lib/supabase';
import type { ProfileValues } from './schema';

export async function fetchAccount(userId: string) {
  const [profile, role] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('user_roles').select('role, campus_id').eq('user_id', userId).single(),
  ]);
  if (profile.error) throw profile.error;
  if (role.error) throw role.error;
  return { profile: profile.data, role: role.data.role, adminCampusId: role.data.campus_id ?? null };
}

export async function fetchCampuses() {
  const { data, error } = await supabase.from('campuses').select('id, name, is_active').eq('is_active', true).order('name');
  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, values: ProfileValues) {
  const { error } = await supabase
    .from('profiles')
    .update({
      first_name: values.first_name,
      last_name: values.last_name,
      phone: values.phone || null,
      student_number: values.student_number || null,
      faculty_or_program: values.faculty_or_program || null,
      study_level: values.study_level || null,
      campus_id: values.campus_id || null,
    })
    .eq('id', userId)
    .select('id')
    .single();
  if (error) throw error;
}

export async function fetchAvatarUrl(path: string) {
  const { data, error } = await supabase.storage.from('avatars').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function replaceAvatar(userId: string, blob: Blob, previous: string | null) {
  const bucket = supabase.storage.from('avatars');
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const upload = await bucket.upload(path, blob, { contentType: 'image/jpeg' });
  if (upload.error) throw upload.error;
  const { error } = await supabase.from('profiles').update({ avatar_url: path }).eq('id', userId).select('id').single();
  if (error) throw error;
  // Nettoyage au mieux : un échec ici ne remet pas en cause la nouvelle photo.
  if (previous) await bucket.remove([previous]);
}
