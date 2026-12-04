-- Périmètre des administrateurs. user_roles.campus_id : NULL = administrateur général,
-- sinon administrateur d'un seul site. Aucun client ne peut écrire cette table.
begin;

alter table public.user_roles add column campus_id uuid references public.campuses (id) on delete restrict;

create function app.admin_campus() returns uuid language sql stable security definer set search_path = '' as
$$ select campus_id from public.user_roles where user_id = auth.uid() $$;

create function app.admin_covers(p_campus uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(app.current_role() = 'admin' and (app.admin_campus() is null or app.admin_campus() = p_campus), false) $$;

create function app.is_general_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(app.current_role() = 'admin' and app.admin_campus() is null, false) $$;

-- Comptes visibles : ceux du site, plus les personnes liées à un dossier du site.
create function app.can_admin_user(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_general_admin()
    or exists (select 1 from public.profiles p where p.id = p_user and app.admin_covers(p.campus_id))
    or exists (select 1 from public.reports r where p_user in (r.user_id, r.assigned_to) and app.admin_covers(r.campus_id))
$$;

revoke execute on function app.admin_campus(), app.admin_covers(uuid), app.is_general_admin(), app.can_admin_user(uuid) from public;
grant execute on function app.admin_campus(), app.admin_covers(uuid), app.is_general_admin(), app.can_admin_user(uuid) to authenticated;

alter policy profiles_read on public.profiles using (id = auth.uid() or app.can_admin_user(id));
alter policy user_roles_read on public.user_roles using (user_id = auth.uid() or app.can_admin_user(user_id));
alter policy reports_read on public.reports using (
  app.admin_covers(campus_id)
  or (app.current_role() is not null and user_id = auth.uid())
  or (app.current_role() = 'manager' and assigned_to = auth.uid())
);

-- Sites et catégories sont communs à toute l'université.
alter policy campuses_admin_insert on public.campuses with check (app.is_general_admin());
alter policy campuses_admin_update on public.campuses using (app.is_general_admin()) with check (app.is_general_admin());
alter policy categories_admin_insert on public.report_categories with check (app.is_general_admin());
alter policy categories_admin_update on public.report_categories using (app.is_general_admin()) with check (app.is_general_admin());

create or replace function public.change_report_status(p_report_id uuid, p_new_status text, p_comment text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_role text := app.current_role();
  v_report public.reports;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null
     or not coalesce(app.admin_covers(v_report.campus_id) or (v_role = 'manager' and v_report.assigned_to = auth.uid()), false) then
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

create or replace function public.add_report_comment(p_report_id uuid, p_comment text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_role text := app.current_role();
  v_report public.reports;
begin
  select * into v_report from public.reports where id = p_report_id for update;
  if v_report.id is null
     or not coalesce(app.admin_covers(v_report.campus_id) or (v_role = 'manager' and v_report.assigned_to = auth.uid()), false) then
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

create or replace function public.assign_report(p_report_id uuid, p_manager_id uuid)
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
  if not app.admin_covers(v_report.campus_id) then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  if v_report.status in ('resolved', 'rejected') then
    raise exception 'REPORT_CLOSED';
  end if;
  if p_manager_id is not null and not exists (
    select 1 from public.user_roles r join public.profiles p on p.id = r.user_id
    where r.user_id = p_manager_id and r.role = 'manager' and p.is_active and app.admin_covers(p.campus_id)
  ) then
    raise exception 'NOT_A_MANAGER';
  end if;
  update public.reports set assigned_to = p_manager_id where id = p_report_id;
  insert into public.report_updates (report_id, actor_id, old_status, new_status, comment)
  values (p_report_id, auth.uid(), v_report.status, v_report.status,
          case when p_manager_id is null then 'Affectation retirée.' else 'Dossier affecté à un responsable.' end);
end $$;

create or replace function public.report_people(p_report_id uuid)
returns table (user_id uuid, first_name text, last_name text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.first_name, p.last_name
  from public.reports r
  join public.profiles p on p.id in (r.user_id, r.assigned_to)
  where r.id = p_report_id
    and (app.admin_covers(r.campus_id)
         or (app.current_role() = 'manager' and r.assigned_to = auth.uid()))
$$;

create or replace function public.admin_set_role(p_user_id uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_target text;
  v_campus uuid;
begin
  if app.current_role() is distinct from 'admin' or p_user_id = auth.uid() then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  select r.role, p.campus_id into v_target, v_campus
  from public.user_roles r join public.profiles p on p.id = r.user_id where r.user_id = p_user_id;
  if v_target is null then
    raise exception 'USER_NOT_FOUND';
  end if;
  -- Seul l'administrateur général nomme ou retire un administrateur.
  if not app.is_general_admin()
     and (p_role = 'admin' or v_target = 'admin' or not app.admin_covers(v_campus)) then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  -- Un administrateur nommé depuis l'application est limité au site de son profil.
  if p_role = 'admin' and v_target <> 'admin' and v_campus is null then
    raise exception 'CAMPUS_REQUIRED';
  end if;
  update public.user_roles
  set role = p_role,
      campus_id = case when p_role <> 'admin' then null when v_target = 'admin' then campus_id else v_campus end
  where user_id = p_user_id;
  if p_role <> 'manager' then
    perform app.release_open_reports(p_user_id);
  end if;
end $$;

create or replace function public.admin_set_active(p_user_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if app.current_role() is distinct from 'admin' or p_user_id = auth.uid() then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  if not app.is_general_admin() and not exists (
    select 1 from public.profiles p join public.user_roles r on r.user_id = p.id
    where p.id = p_user_id and r.role <> 'admin' and app.admin_covers(p.campus_id)
  ) then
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

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if app.current_role() is distinct from 'admin' then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total', (select count(*) from public.reports r where app.admin_covers(r.campus_id)),
    'by_status', (select jsonb_object_agg(s.status, (select count(*) from public.reports r where app.admin_covers(r.campus_id) and r.status = s.status))
                  from unnest(array['pending', 'in_progress', 'resolved', 'rejected']) as s(status)),
    'by_category', (select coalesce(jsonb_agg(jsonb_build_object('label', name, 'count', n) order by n desc, name), '[]'::jsonb)
                    from (select c.name, count(r.id) as n from public.report_categories c
                          left join public.reports r on r.category_id = c.id and app.admin_covers(r.campus_id) group by c.id, c.name
                          having c.is_active or count(r.id) > 0) t),
    'by_campus', (select coalesce(jsonb_agg(jsonb_build_object('label', name, 'count', n) order by n desc, name), '[]'::jsonb)
                  from (select c.name, count(r.id) as n from public.campuses c
                        left join public.reports r on r.campus_id = c.id
                        where app.admin_covers(c.id) group by c.id, c.name
                        having c.is_active or count(r.id) > 0) t),
    'by_day', (select jsonb_agg(jsonb_build_object('label', to_char(d.day, 'YYYY-MM-DD'), 'count',
                        (select count(*) from public.reports r where app.admin_covers(r.campus_id) and (r.created_at at time zone 'UTC')::date = d.day)) order by d.day)
               from (select ((now() at time zone 'UTC')::date - i) as day from generate_series(0, 13) i) d)
  );
end $$;

commit;
