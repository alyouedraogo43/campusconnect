-- Droits explicites puis RLS. On retire tout avant d'accorder : le résultat ne dépend
-- pas des privilèges par défaut du projet Supabase.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public;

grant usage on schema public to anon, authenticated, service_role;
grant usage on schema app to anon, authenticated;
grant execute on function app.current_role() to anon, authenticated;
grant execute on function
  public.change_report_status(uuid, text, text),
  public.add_report_comment(uuid, text),
  public.assign_report(uuid, uuid),
  public.report_people(uuid),
  public.admin_set_role(uuid, text),
  public.admin_set_active(uuid, boolean)
to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select on public.campuses to anon, authenticated;
grant insert, update on public.campuses to authenticated;
grant select, insert, update on public.report_categories to authenticated;
grant select on public.profiles, public.user_roles, public.report_updates to authenticated;
grant update (first_name, last_name, phone, student_number, faculty_or_program, study_level, campus_id, avatar_url)
  on public.profiles to authenticated;
grant select on public.reports to authenticated;
grant insert (user_id, category_id, campus_id, title, description, location_details, image_path)
  on public.reports to authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select, insert, update, delete on public.announcements to authenticated;

alter table public.campuses enable row level security;
alter table public.report_categories enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.reports enable row level security;
alter table public.report_updates enable row level security;
alter table public.notifications enable row level security;
alter table public.announcements enable row level security;

-- Sites : lisibles avant connexion (formulaire d'inscription).
create policy campuses_public_read on public.campuses for select to anon using (is_active);
create policy campuses_read on public.campuses for select to authenticated using (app.current_role() is not null);
create policy campuses_admin_insert on public.campuses for insert to authenticated with check (app.current_role() = 'admin');
create policy campuses_admin_update on public.campuses for update to authenticated
  using (app.current_role() = 'admin') with check (app.current_role() = 'admin');

create policy categories_read on public.report_categories for select to authenticated using (app.current_role() is not null);
create policy categories_admin_insert on public.report_categories for insert to authenticated with check (app.current_role() = 'admin');
create policy categories_admin_update on public.report_categories for update to authenticated
  using (app.current_role() = 'admin') with check (app.current_role() = 'admin');

-- Un compte désactivé lit encore son profil et son rôle pour afficher le message adapté.
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or app.current_role() = 'admin');
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid() and app.current_role() is not null)
  with check (id = auth.uid());

create policy user_roles_read on public.user_roles for select to authenticated
  using (user_id = auth.uid() or app.current_role() = 'admin');

create policy reports_read on public.reports for select to authenticated using (
  app.current_role() = 'admin'
  or (app.current_role() is not null and user_id = auth.uid())
  or (app.current_role() = 'manager' and assigned_to = auth.uid())
);
create policy reports_student_insert on public.reports for insert to authenticated
  with check (app.current_role() = 'student' and user_id = auth.uid());

-- La sous-requête applique la RLS de reports : mêmes droits que le dossier.
create policy report_updates_read on public.report_updates for select to authenticated
  using (exists (select 1 from public.reports r where r.id = report_id));

create policy notifications_read on public.notifications for select to authenticated
  using (user_id = auth.uid() and app.current_role() is not null);
create policy notifications_mark_read on public.notifications for update to authenticated
  using (user_id = auth.uid() and app.current_role() is not null)
  with check (user_id = auth.uid());

create policy announcements_read on public.announcements for select to authenticated using (
  app.current_role() = 'admin'
  or (app.current_role() is not null and is_published and published_at <= now()
      and (expires_at is null or expires_at > now()))
);
create policy announcements_admin_insert on public.announcements for insert to authenticated
  with check (app.current_role() = 'admin');
create policy announcements_admin_update on public.announcements for update to authenticated
  using (app.current_role() = 'admin') with check (app.current_role() = 'admin');
-- Règle de conservation : seul un brouillon jamais publié peut être supprimé.
create policy announcements_admin_delete_draft on public.announcements for delete to authenticated
  using (app.current_role() = 'admin' and published_at is null);
