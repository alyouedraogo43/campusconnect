-- Règles métier imposées par la base.

-- Rôle de l'utilisateur courant ; null si anonyme ou compte désactivé.
create function app.current_role() returns text
language sql stable security definer set search_path = '' as $$
  select r.role
  from public.user_roles r
  join public.profiles p on p.id = r.user_id
  where r.user_id = auth.uid() and p.is_active
$$;

-- Toute inscription crée un étudiant : les métadonnées ne peuvent pas choisir le rôle.
create function app.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_campus uuid;
  v_level text := meta ->> 'study_level';
begin
  select id into v_campus from public.campuses where id::text = meta ->> 'campus_id' and is_active;
  insert into public.profiles (id, email, first_name, last_name, faculty_or_program, study_level, campus_id)
  values (
    new.id,
    new.email,
    left(btrim(coalesce(meta ->> 'first_name', '')), 80),
    left(btrim(coalesce(meta ->> 'last_name', '')), 80),
    nullif(left(btrim(coalesce(meta ->> 'faculty_or_program', '')), 120), ''),
    case when v_level in ('L1', 'L2', 'L3', 'M1', 'M2', 'Doctorat') then v_level end,
    v_campus
  );
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app.handle_new_user();

create function app.sync_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function app.sync_email();

create function app.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_touch before update on public.profiles for each row execute function app.touch_updated_at();
create trigger reports_touch before update on public.reports for each row execute function app.touch_updated_at();

create function app.prepare_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Verrou par auteur : la limite quotidienne résiste aux envois simultanés.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if (select count(*) from public.reports
      where user_id = new.user_id and created_at > now() - interval '24 hours') >= 10 then
    raise exception 'REPORT_DAILY_LIMIT';
  end if;
  if not exists (select 1 from public.report_categories where id = new.category_id and is_active) then
    raise exception 'INACTIVE_CATEGORY';
  end if;
  if not exists (select 1 from public.campuses where id = new.campus_id and is_active) then
    raise exception 'INACTIVE_CAMPUS';
  end if;
  new.reference := 'UNB-' || to_char(now(), 'YYYY') || '-'
    || lpad(nextval('public.report_reference_seq')::text, 6, '0');
  new.status := 'pending';
  new.assigned_to := null;
  new.created_at := now();
  new.updated_at := now();
  return new;
end $$;
create trigger reports_prepare before insert on public.reports for each row execute function app.prepare_report();

create function app.log_report_creation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.report_updates (report_id, actor_id, new_status) values (new.id, new.user_id, new.status);
  return new;
end $$;
create trigger reports_log_creation after insert on public.reports for each row execute function app.log_report_creation();

create function app.prepare_announcement() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.author_id := auth.uid();
    new.published_at := case when new.is_published then now() end;
  else
    new.author_id := old.author_id;
    new.published_at := coalesce(old.published_at, case when new.is_published then now() end);
  end if;
  return new;
end $$;
create trigger announcements_prepare before insert or update on public.announcements
  for each row execute function app.prepare_announcement();

create function public.change_report_status(p_report_id uuid, p_new_status text, p_comment text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_role text := app.current_role();
  v_report public.reports;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null
     or not coalesce(v_role = 'admin' or (v_role = 'manager' and v_report.assigned_to = auth.uid()), false) then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;

  if not coalesce(case v_report.status
      when 'pending' then p_new_status = 'in_progress' or (p_new_status = 'rejected' and v_role = 'admin')
      when 'in_progress' then p_new_status = 'resolved' or (p_new_status = 'rejected' and v_role = 'admin')
      when 'resolved' then p_new_status = 'in_progress' and v_role = 'admin'
      else false
    end, false) then
    raise exception 'INVALID_TRANSITION';
  end if;

  if v_comment is null and (p_new_status in ('resolved', 'rejected') or v_report.status = 'resolved') then
    raise exception 'COMMENT_REQUIRED';
  end if;

  update public.reports set status = p_new_status where id = p_report_id;
  insert into public.report_updates (report_id, actor_id, old_status, new_status, comment)
  values (p_report_id, auth.uid(), v_report.status, p_new_status, v_comment);
  insert into public.notifications (user_id, report_id, message)
  values (v_report.user_id, p_report_id, 'Le statut du signalement ' || v_report.reference || ' a changé.');
end $$;

create function public.add_report_comment(p_report_id uuid, p_comment text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_role text := app.current_role();
  v_report public.reports;
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null
     or not coalesce(v_role = 'admin' or (v_role = 'manager' and v_report.assigned_to = auth.uid()), false) then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_comment, '')), '') is null then
    raise exception 'COMMENT_REQUIRED';
  end if;
  insert into public.report_updates (report_id, actor_id, old_status, new_status, comment)
  values (p_report_id, auth.uid(), v_report.status, v_report.status, btrim(p_comment));
  insert into public.notifications (user_id, report_id, message)
  values (v_report.user_id, p_report_id, 'Nouveau commentaire sur le signalement ' || v_report.reference || '.');
end $$;

create function public.assign_report(p_report_id uuid, p_manager_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_report public.reports;
begin
  if app.current_role() is distinct from 'admin' then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null then
    raise exception 'REPORT_NOT_FOUND';
  end if;
  if v_report.status in ('resolved', 'rejected') then
    raise exception 'REPORT_CLOSED';
  end if;
  if p_manager_id is not null and not exists (
    select 1 from public.user_roles r join public.profiles p on p.id = r.user_id
    where r.user_id = p_manager_id and r.role = 'manager' and p.is_active
  ) then
    raise exception 'NOT_A_MANAGER';
  end if;
  update public.reports set assigned_to = p_manager_id where id = p_report_id;
  insert into public.report_updates (report_id, actor_id, old_status, new_status, comment)
  values (p_report_id, auth.uid(), v_report.status, v_report.status,
          case when p_manager_id is null then 'Affectation retirée.' else 'Dossier affecté à un responsable.' end);
end $$;

-- Noms utiles sur un dossier, sans exposer téléphone, e-mail ni numéro étudiant.
create function public.report_people(p_report_id uuid)
returns table (user_id uuid, first_name text, last_name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.first_name, p.last_name
  from public.reports r
  join public.profiles p on p.id in (r.user_id, r.assigned_to)
  where r.id = p_report_id
    and (app.current_role() = 'admin'
         or (app.current_role() = 'manager' and r.assigned_to = auth.uid()))
$$;

create function app.release_open_reports(p_manager_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.reports set assigned_to = null
  where assigned_to = p_manager_id and status in ('pending', 'in_progress')
$$;

create function public.admin_set_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.current_role() is distinct from 'admin' or p_user_id = auth.uid() then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  update public.user_roles set role = p_role where user_id = p_user_id;
  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;
  if p_role <> 'manager' then
    perform app.release_open_reports(p_user_id);
  end if;
end $$;

create function public.admin_set_active(p_user_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.current_role() is distinct from 'admin' or p_user_id = auth.uid() then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  update public.profiles set is_active = p_active where id = p_user_id;
  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;
  if not p_active then
    perform app.release_open_reports(p_user_id);
  end if;
end $$;
