-- Entraide étudiante : publications, réponses, signalements d'abus. Exige la migration 000700.
begin;

create table public.help_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  author_name text not null default '',  -- « Prénom N. », fixé par la base : aucun profil n'est exposé
  campus_id uuid references public.campuses (id) on delete restrict,
  category text not null check (category in ('study_partner', 'project_partner', 'subject_help', 'experience')),
  title text not null check (char_length(btrim(title)) between 5 and 120),
  content text not null check (char_length(btrim(content)) between 10 and 2000),
  is_hidden boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.help_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.help_posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  author_name text not null default '',
  campus_id uuid references public.campuses (id) on delete restrict,
  content text not null check (char_length(btrim(content)) between 2 and 1000),
  is_hidden boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.content_flags (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  post_id uuid references public.help_posts (id) on delete cascade,
  reply_id uuid references public.help_replies (id) on delete cascade,
  campus_id uuid references public.campuses (id) on delete restrict,
  reason text not null check (char_length(btrim(reason)) between 5 and 300),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, reply_id) = 1),
  unique (reporter_id, post_id),
  unique (reporter_id, reply_id)
);
create index help_posts_recent on public.help_posts (created_at desc);
create index help_replies_post on public.help_replies (post_id, created_at);

-- Valeurs imposées et limites sur 24 h (3 publications, 20 réponses).
create function app.prepare_help() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_count int;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.author_id::text, 1));
  if tg_table_name = 'help_posts' then
    select count(*) into v_count from public.help_posts where author_id = new.author_id and created_at > now() - interval '24 hours';
    if v_count >= 3 then raise exception 'POST_DAILY_LIMIT'; end if;
  else
    select count(*) into v_count from public.help_replies where author_id = new.author_id and created_at > now() - interval '24 hours';
    if v_count >= 20 then raise exception 'REPLY_DAILY_LIMIT'; end if;
  end if;
  select coalesce(nullif(btrim(first_name || ' ' || coalesce(nullif(left(last_name, 1), '') || '.', '')), ''), 'Étudiant'), campus_id
    into new.author_name, new.campus_id from public.profiles where id = new.author_id;
  new.is_hidden := false;
  new.deleted_at := null;
  new.created_at := now();
  return new;
end $$;
create trigger help_posts_prepare before insert on public.help_posts for each row execute function app.prepare_help();
create trigger help_replies_prepare before insert on public.help_replies for each row execute function app.prepare_help();

create function app.prepare_flag() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.campus_id := coalesce(
    (select campus_id from public.help_posts where id = new.post_id),
    (select campus_id from public.help_replies where id = new.reply_id));
  new.status := 'open';
  new.created_at := now();
  return new;
end $$;
create trigger content_flags_prepare before insert on public.content_flags for each row execute function app.prepare_flag();

revoke all on public.help_posts, public.help_replies, public.content_flags from anon, authenticated;
grant all on public.help_posts, public.help_replies, public.content_flags to service_role;
grant select on public.help_posts, public.help_replies, public.content_flags to authenticated;
grant insert (id, category, title, content) on public.help_posts to authenticated;
grant insert (id, post_id, content) on public.help_replies to authenticated;
grant insert (post_id, reply_id, reason) on public.content_flags to authenticated;

alter table public.help_posts enable row level security;
alter table public.help_replies enable row level security;
alter table public.content_flags enable row level security;

create policy help_posts_read on public.help_posts for select to authenticated using (
  app.admin_covers(campus_id)
  or (app.current_role() = 'student' and deleted_at is null and (not is_hidden or author_id = auth.uid()))
);
create policy help_posts_insert on public.help_posts for insert to authenticated
  with check (app.current_role() = 'student' and author_id = auth.uid());
create policy help_replies_read on public.help_replies for select to authenticated using (
  app.admin_covers(campus_id)
  or (exists (select 1 from public.help_posts p where p.id = post_id)
      and deleted_at is null and (not is_hidden or author_id = auth.uid()))
);
create policy help_replies_insert on public.help_replies for insert to authenticated with check (
  app.current_role() = 'student' and author_id = auth.uid()
  and exists (select 1 from public.help_posts p where p.id = post_id and not p.is_hidden)
);
create policy content_flags_read on public.content_flags for select to authenticated
  using (app.admin_covers(campus_id) or (app.current_role() = 'student' and reporter_id = auth.uid()));
-- On ne signale qu'un contenu visible, écrit par quelqu'un d'autre.
create policy content_flags_insert on public.content_flags for insert to authenticated with check (
  app.current_role() = 'student' and reporter_id = auth.uid() and (
    exists (select 1 from public.help_posts p where p.id = post_id and p.author_id <> auth.uid())
    or exists (select 1 from public.help_replies r where r.id = reply_id and r.author_id <> auth.uid()))
);

-- Retrait par l'auteur : le contenu reste en base (limites et modération).
create function public.remove_my_content(p_post_id uuid, p_reply_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if app.current_role() is null then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  update public.help_posts set deleted_at = now() where id = p_post_id and author_id = auth.uid();
  if not found then
    update public.help_replies set deleted_at = now() where id = p_reply_id and author_id = auth.uid();
    if not found then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  end if;
end $$;

-- Masquer ou rétablir, et clore les signalements ouverts sur ce contenu.
create function public.moderate_content(p_post_id uuid, p_reply_id uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_post_id is not null then
    update public.help_posts set is_hidden = p_hidden where id = p_post_id and app.admin_covers(campus_id);
  else
    update public.help_replies set is_hidden = p_hidden where id = p_reply_id and app.admin_covers(campus_id);
  end if;
  if not found then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  update public.content_flags set status = 'closed'
  where status = 'open' and (post_id = p_post_id or reply_id = p_reply_id);
end $$;

revoke execute on function public.remove_my_content(uuid, uuid), public.moderate_content(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.remove_my_content(uuid, uuid), public.moderate_content(uuid, uuid, boolean) to authenticated;
revoke execute on function app.prepare_help(), app.prepare_flag() from public;

commit;
