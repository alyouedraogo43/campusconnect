import { supabase } from '../../lib/supabase';
import type { ReportStatus } from '../../types/database';
import type { ReportValues } from './schema';

export const PAGE_SIZE = 20;
const BUCKET = 'report-photos';
const columns = '*, report_categories(name), campuses(name)';
// Les noms ne sont renvoyés qu'à qui peut lire les profils (administration).
const adminColumns =
  '*, report_categories(name), campuses(name), author:profiles!reports_user_id_fkey(first_name, last_name), assignee:profiles!reports_assigned_to_fkey(first_name, last_name)';

export type Photo = { blob: Blob; token: string };

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('report_categories')
    .select('id, name, is_active')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return data;
}

export async function createReport(input: { id: string; userId: string; values: ReportValues; photo: Photo | null }) {
  const { id, userId, values, photo } = input;
  const imagePath = photo ? `${userId}/${id}-${photo.token}.jpg` : null;

  if (photo && imagePath) {
    const { error } = await supabase.storage.from(BUCKET).upload(imagePath, photo.blob, { contentType: 'image/jpeg' });
    // « Déjà présent » : la photo a été reçue lors d'une tentative précédente.
    if (error && !/exist|duplicate/i.test(error.message)) throw error;
  }

  const { error } = await supabase.from('reports').insert({ id, user_id: userId, image_path: imagePath, ...values });
  if (!error) return;

  // La tentative précédente a peut-être abouti alors que la réponse s'est perdue.
  const existing = await supabase.from('reports').select('id').eq('id', id).maybeSingle();
  if (existing.data) return;
  // Photo orpheline : la politique de stockage empêche de retirer une photo rattachée.
  if (imagePath && !existing.error) await supabase.storage.from(BUCKET).remove([imagePath]);
  throw error;
}

export async function fetchMyReports(userId: string, page: number) {
  const { data, error } = await supabase
    .from('reports')
    .select(columns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

export async function countMyReports(userId: string) {
  const statuses: ReportStatus[] = ['pending', 'in_progress', 'resolved', 'rejected'];
  const counts = await Promise.all(
    statuses.map(async (status) => {
      const { count, error } = await supabase
        .from('reports')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', status);
      if (error) throw error;
      return [status, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<ReportStatus, number>;
}

export async function fetchReport(id: string) {
  const [report, updates] = await Promise.all([
    supabase.from('reports').select(columns).eq('id', id).maybeSingle(),
    supabase.from('report_updates').select('*').eq('report_id', id).order('created_at'),
  ]);
  if (report.error) throw report.error;
  if (updates.error) throw updates.error;
  return report.data ? { ...report.data, updates: updates.data } : null;
}

export async function fetchPhotoUrl(path: string) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export type ReportFilters = { status?: ReportStatus; category?: string; campus?: string; from?: string; to?: string };

/** Liste de traitement : la RLS limite un responsable à ses dossiers affectés. */
export async function fetchReports(filters: ReportFilters, page: number) {
  let query = supabase.from('reports').select(adminColumns);
  if (filters.status) query = query.eq('status', filters.status);
  if (filters.category) query = query.eq('category_id', filters.category);
  if (filters.campus) query = query.eq('campus_id', filters.campus);
  if (filters.from) query = query.gte('created_at', `${filters.from}T00:00:00Z`);
  if (filters.to) query = query.lte('created_at', `${filters.to}T23:59:59.999Z`);
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

export async function fetchPeople(reportId: string) {
  const { data, error } = await supabase.rpc('report_people', { p_report_id: reportId });
  if (error) throw error;
  return data;
}

export async function changeStatus(reportId: string, status: ReportStatus, comment: string) {
  const { error } = await supabase.rpc('change_report_status', {
    p_report_id: reportId,
    p_new_status: status,
    p_comment: comment.trim() || null,
  });
  if (error) throw error;
}

export async function addComment(reportId: string, comment: string) {
  const { error } = await supabase.rpc('add_report_comment', { p_report_id: reportId, p_comment: comment.trim() });
  if (error) throw error;
}

export async function assignReport(reportId: string, managerId: string | null) {
  const { error } = await supabase.rpc('assign_report', { p_report_id: reportId, p_manager_id: managerId });
  if (error) throw error;
}
