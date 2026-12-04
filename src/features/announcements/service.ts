import { supabase } from '../../lib/supabase';
import type { AnnouncementCategory, AnnouncementRow } from '../../types/database';
import type { AnnouncementValues } from './schema';

const BUCKET = 'announcement-images';

/** La RLS ne renvoie aux non-administrateurs que les annonces publiées et non expirées. */
export async function fetchAnnouncements(category: AnnouncementCategory | '', publishedOnly: boolean) {
  let query = supabase.from('announcements').select('*');
  if (category) query = query.eq('category', category);
  if (publishedOnly) query = query.eq('is_published', true).or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data;
}

export async function saveAnnouncement(current: AnnouncementRow | null, values: AnnouncementValues, image: Blob | null) {
  let image_url = current?.image_url ?? null;
  if (image) {
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, image, { contentType: 'image/jpeg' });
    if (error) throw error;
    image_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  const { expires_on, ...rest } = values;
  const row = { ...rest, image_url, expires_at: expires_on ? `${expires_on}T23:59:59Z` : null };
  const { error } = current
    ? await supabase.from('announcements').update(row).eq('id', current.id).select('id').single()
    : await supabase.from('announcements').insert(row);
  if (error) throw error;
}

export async function setPublished(id: string, is_published: boolean) {
  const { error } = await supabase.from('announcements').update({ is_published }).eq('id', id).select('id').single();
  if (error) throw error;
}

export async function deleteDraft(announcement: AnnouncementRow) {
  const { error } = await supabase.from('announcements').delete().eq('id', announcement.id).select('id').single();
  if (error) throw error;
  const path = announcement.image_url?.split(`/${BUCKET}/`)[1];
  if (path) await supabase.storage.from(BUCKET).remove([path]);
}
