import { supabase } from '../../lib/supabase';
import type { HelpCategory } from '../../types/database';
import type { PostValues } from './schema';

export type Target = { post_id: string } | { reply_id: string };

const ids = (target: Target) => ({
  p_post_id: 'post_id' in target ? target.post_id : null,
  p_reply_id: 'reply_id' in target ? target.reply_id : null,
});

export async function fetchPosts(category: HelpCategory | '', search: string) {
  // La RLS laisse l'auteur voir sa publication masquée : elle porte alors la mention.
  let query = supabase.from('help_posts').select('*').is('deleted_at', null);
  if (category) query = query.eq('category', category);
  const term = search.replace(/[,()%*\\"]/g, ' ').trim();
  if (term) query = query.or(`title.ilike.%${term}%,content.ilike.%${term}%`);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data;
}

export async function fetchPost(id: string) {
  const [post, replies] = await Promise.all([
    supabase.from('help_posts').select('*').eq('id', id).maybeSingle(),
    supabase.from('help_replies').select('*').eq('post_id', id).is('deleted_at', null).order('created_at').limit(100),
  ]);
  if (post.error) throw post.error;
  if (replies.error) throw replies.error;
  return { post: post.data, replies: replies.data };
}

/** L'identifiant vient du client : un renvoi après coupure réseau ne crée pas de doublon. */
export async function createPost(id: string, values: PostValues) {
  const { error } = await supabase.from('help_posts').insert({ id, ...values });
  if (error && error.code !== '23505') throw error;
}

export async function createReply(id: string, post_id: string, content: string) {
  const { error } = await supabase.from('help_replies').insert({ id, post_id, content });
  if (error && error.code !== '23505') throw error;
}

export async function flagContent(target: Target, reason: string) {
  const { error } = await supabase.from('content_flags').insert({ ...target, reason });
  // 23505 : déjà signalé par cette personne, rien de plus à faire.
  if (error && error.code !== '23505') throw error;
}

export async function removeMine(target: Target) {
  const { error } = await supabase.rpc('remove_my_content', ids(target));
  if (error) throw error;
}

export async function moderate(target: Target, hidden: boolean) {
  const { error } = await supabase.rpc('moderate_content', { ...ids(target), p_hidden: hidden });
  if (error) throw error;
}

export async function fetchOpenFlags() {
  const { data, error } = await supabase
    .from('content_flags')
    .select('*, help_posts(id, title, content, author_name), help_replies(post_id, content, author_name)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}
