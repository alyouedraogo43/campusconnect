\set ON_ERROR_STOP on
\set QUIET on
create schema tests;
grant usage on schema tests to anon, authenticated;

create function tests.ok(condition boolean, label text) returns void language plpgsql as $$
begin
  if condition is not true then raise exception 'ECHEC: %', label; end if;
  raise notice 'OK  %', label;
end $$;
-- La requête doit échouer avec un message contenant "expected".
create function tests.fails(query text, expected text, label text) returns void language plpgsql as $$
begin
  begin
    execute query;
  exception when others then
    if position(expected in sqlerrm) = 0 then raise exception 'ECHEC: % (erreur inattendue: %)', label, sqlerrm; end if;
    raise notice 'OK  %', label;
    return;
  end;
  raise exception 'ECHEC: % (aucune erreur)', label;
end $$;
-- Nombre de lignes touchées ou renvoyées.
create function tests.rows(query text, expected int, label text) returns void language plpgsql as $$
declare n int;
begin
  execute query;
  get diagnostics n = row_count;
  perform tests.ok(n = expected, label || ' (' || n || '/' || expected || ')');
end $$;
create function tests.login(uid uuid) returns void language sql as
  $$ select set_config('request.jwt.claims', json_build_object('sub', uid)::text, false) $$;

\set alice '00000000-0000-0000-0000-00000000000a'
\set bob   '00000000-0000-0000-0000-00000000000b'
\set mgr   '00000000-0000-0000-0000-00000000000c'
\set mgr2  '00000000-0000-0000-0000-00000000000d'
\set adm   '00000000-0000-0000-0000-00000000000e'

insert into auth.users values
  (:'alice', 'alice@test.local', '{"first_name":"Alice","role":"admin","study_level":"L2","campus_id":"pas-un-uuid"}'),
  (:'bob', 'bob@test.local', '{"first_name":"Bob"}'),
  (:'mgr', 'mgr@test.local', '{}'),
  (:'mgr2', 'mgr2@test.local', null),
  (:'adm', 'adm@test.local', '{}');
select tests.ok((select role from public.user_roles where user_id = :'alice') = 'student', 'un rôle forgé à l''inscription est ignoré');
select tests.ok((select campus_id is null from public.profiles where id = :'alice'), 'un site invalide ne bloque pas l''inscription');
update public.user_roles set role = 'manager' where user_id in (:'mgr', :'mgr2');
update public.user_roles set role = 'admin' where user_id = :'adm';
select id as cat from public.report_categories where name = 'Restauration' \gset
select id as campus from public.campuses where name = 'Nasso' \gset

-- Anonyme
set role anon;
select tests.rows('select * from public.campuses', 2, 'anonyme : lit les sites actifs');
select tests.fails('select * from public.profiles', 'permission denied', 'anonyme : aucun profil');
select tests.fails('select * from public.reports', 'permission denied', 'anonyme : aucun signalement');
select tests.fails('select public.assign_report(gen_random_uuid(), null)', 'permission denied', 'anonyme : fonctions interdites');

-- Étudiante Alice
reset role; select tests.login(:'alice'); set role authenticated;
select tests.rows('select * from public.profiles', 1, 'étudiant : ne lit que son profil');
select tests.fails($q$update public.user_roles set role = 'admin'$q$, 'permission denied', 'étudiant : ne modifie pas les rôles');
select tests.fails($q$update public.profiles set is_active = true$q$, 'permission denied', 'étudiant : ne modifie pas son activation');
select tests.fails($q$update public.profiles set email = 'x@y.z'$q$, 'permission denied', 'étudiant : ne modifie pas son e-mail');
select tests.rows(format($q$update public.profiles set phone = '70000000' where id = %L$q$, :'alice'), 1, 'étudiant : modifie son profil');
select tests.rows(format($q$update public.profiles set phone = '0' where id = %L$q$, :'bob'), 0, 'étudiant : ne modifie pas le profil d''autrui');
select tests.fails(format($q$select public.admin_set_role(%L, 'admin')$q$, :'alice'), 'NOT_ALLOWED', 'étudiant : ne s''attribue pas un rôle');

insert into storage.objects (bucket_id, name) values ('report-photos', :'alice' || '/a.jpg');
select tests.fails(format($q$insert into storage.objects (bucket_id, name) values ('report-photos', %L)$q$, :'bob' || '/x.jpg'),
  'row-level security', 'étudiant : pas d''envoi dans le dossier d''autrui');
insert into public.reports (user_id, category_id, campus_id, title, description, location_details, image_path)
values (:'alice', :'cat', :'campus', 'Indisponibilité des repas', 'Les repas sont épuisés avant l''heure habituelle.', 'Restaurant', :'alice' || '/a.jpg');
select id as report, reference as ref from public.reports \gset
select tests.ok(:'ref' ~ '^UNB-\d{4}-\d{6}$', 'référence générée : ' || :'ref');
select tests.rows('select * from public.report_updates', 1, 'création inscrite dans l''historique');
select tests.fails(format($q$insert into public.reports (user_id, category_id, campus_id, title, description, location_details, status)
  values (%L, %L, %L, 'Titre valide', 'Une description assez longue.', 'Lieu', 'resolved')$q$, :'alice', :'cat', :'campus'),
  'permission denied', 'étudiant : ne choisit pas le statut');
select tests.fails(format($q$insert into public.reports (user_id, category_id, campus_id, title, description, location_details)
  values (%L, %L, %L, 'Titre valide', 'Une description assez longue.', 'Lieu')$q$, :'bob', :'cat', :'campus'),
  'row-level security', 'étudiant : ne signale pas au nom d''autrui');
select tests.fails(format($q$insert into public.reports (user_id, category_id, campus_id, title, description, location_details, image_path)
  values (%L, %L, %L, 'Titre valide', 'Une description assez longue.', 'Lieu', %L)$q$, :'alice', :'cat', :'campus', :'bob' || '/b.jpg'),
  'check constraint', 'étudiant : ne rattache pas la photo d''autrui');
select tests.fails($q$update public.reports set status = 'resolved'$q$, 'permission denied', 'étudiant : ne change pas le statut');
select tests.fails($q$delete from public.reports$q$, 'permission denied', 'étudiant : ne supprime pas un signalement');
select tests.fails(format($q$select public.change_report_status(%L, 'in_progress')$q$, :'report'), 'NOT_ALLOWED', 'étudiant : fonction de statut refusée');
select tests.fails($q$insert into public.report_updates (report_id, new_status) values (gen_random_uuid(), 'resolved')$q$, 'permission denied', 'historique non falsifiable');
select tests.fails($q$insert into public.announcements (title, content, category) values ('Annonce test', 'Contenu de test long', 'news')$q$, 'row-level security', 'étudiant : ne publie pas d''annonce');
select tests.rows('delete from storage.objects', 0, 'photo rattachée : non supprimable');

-- Renvoi après coupure réseau : même identifiant, aucun doublon.
select tests.fails(format($q$insert into public.reports (id, user_id, category_id, campus_id, title, description, location_details)
  values (%L, %L, %L, %L, 'Titre valide', 'Une description assez longue.', 'Lieu')$q$, :'report', :'alice', :'cat', :'campus'),
  'duplicate key', 'renvoi du même signalement refusé (pas de doublon)');

-- Étudiant Bob
reset role; select tests.login(:'bob'); set role authenticated;
select tests.rows('select * from public.reports', 0, 'autre étudiant : signalement invisible');
select tests.rows('select * from public.report_updates', 0, 'autre étudiant : historique invisible');
select tests.rows('select * from storage.objects', 0, 'autre étudiant : photo invisible');
select tests.rows(format('select * from public.report_people(%L)', :'report'), 0, 'autre étudiant : aucun nom');

-- Responsable non affecté
reset role; select tests.login(:'mgr'); set role authenticated;
select tests.rows('select * from public.reports', 0, 'responsable non affecté : rien');
select tests.fails(format($q$select public.change_report_status(%L, 'in_progress')$q$, :'report'), 'NOT_ALLOWED', 'responsable non affecté : statut refusé');
select tests.fails(format('select public.assign_report(%L, %L)', :'report', :'mgr'), 'NOT_ALLOWED', 'responsable : ne s''affecte pas');

-- Administrateur
reset role; select tests.login(:'adm'); set role authenticated;
select tests.rows('select * from public.reports', 1, 'admin : voit tout');
select tests.fails(format('select public.assign_report(%L, %L)', :'report', :'bob'), 'NOT_A_MANAGER', 'admin : affecte seulement un responsable');
select public.assign_report(:'report', :'mgr');
select tests.fails(format($q$select public.change_report_status(%L, 'resolved', 'x')$q$, :'report'), 'INVALID_TRANSITION', 'transition interdite : attente → résolu');
select tests.fails(format($q$select public.change_report_status(%L, null)$q$, :'report'), 'INVALID_TRANSITION', 'statut nul refusé');
select tests.fails(format($q$select public.admin_set_role(%L, 'student')$q$, :'adm'), 'NOT_ALLOWED', 'admin : ne change pas son propre rôle');

-- Responsable affecté
reset role; select tests.login(:'mgr'); set role authenticated;
select tests.rows('select * from public.reports', 1, 'responsable affecté : voit le dossier');
select tests.rows('select * from storage.objects', 1, 'responsable affecté : voit la photo');
select tests.rows('select * from public.profiles', 1, 'responsable : pas de profils complets d''étudiants');
select tests.rows(format('select * from public.report_people(%L)', :'report'), 2, 'responsable : noms de l''auteur et du responsable');
select tests.fails(format($q$select public.change_report_status(%L, 'rejected', 'x')$q$, :'report'), 'INVALID_TRANSITION', 'responsable : ne rejette pas');
select public.change_report_status(:'report', 'in_progress');
select tests.fails(format($q$select public.change_report_status(%L, 'resolved', '  ')$q$, :'report'), 'COMMENT_REQUIRED', 'résolution : commentaire obligatoire');
select public.add_report_comment(:'report', 'Prestataire contacté.');
select public.change_report_status(:'report', 'resolved', 'Service rétabli.');
select tests.fails(format($q$select public.change_report_status(%L, 'in_progress', 'x')$q$, :'report'), 'INVALID_TRANSITION', 'responsable : ne rouvre pas');

-- Retour étudiant
reset role; select tests.login(:'alice'); set role authenticated;
select tests.ok((select status from public.reports) = 'resolved', 'étudiant : voit le statut résolu');
select tests.rows('select * from public.report_updates', 5, 'historique complet conservé');
select tests.rows('select * from public.notifications', 3, 'notifications reçues');
select tests.rows('update public.notifications set read_at = now()', 3, 'étudiant : marque comme lu');
select tests.fails($q$update public.notifications set message = 'x'$q$, 'permission denied', 'message de notification non modifiable');

-- Limite quotidienne
do $$ begin
  for i in 1..9 loop
    insert into public.reports (user_id, category_id, campus_id, title, description, location_details)
    select auth.uid(), c.id, s.id, 'Signalement ' || i, 'Une description assez longue.', 'Lieu'
    from public.report_categories c, public.campuses s where c.name = 'Autres difficultés' and s.name = 'Nasso';
  end loop;
end $$;
select tests.fails(format($q$insert into public.reports (user_id, category_id, campus_id, title, description, location_details)
  values (%L, %L, %L, 'Titre valide', 'Une description assez longue.', 'Lieu')$q$, :'alice', :'cat', :'campus'),
  'REPORT_DAILY_LIMIT', 'onzième signalement en 24 h refusé');

-- Statistiques
select tests.fails('select public.admin_stats()', 'NOT_ALLOWED', 'étudiant : statistiques refusées');
reset role; select tests.login(:'adm'); set role authenticated;
select tests.ok((public.admin_stats() ->> 'total')::int = (select count(*) from public.reports), 'statistiques : total égal au comptage direct');
select tests.ok(public.admin_stats() -> 'by_status' ->> 'resolved' = (select count(*)::text from public.reports where status = 'resolved'), 'statistiques : résolus exacts');
select tests.ok((select sum((x ->> 'count')::int) from jsonb_array_elements(public.admin_stats() -> 'by_day') x) = 10, 'statistiques : évolution complète');
select tests.ok((select count(*) from pg_constraint where conname in
  ('reports_user_id_fkey', 'reports_assigned_to_fkey', 'reports_category_id_fkey', 'reports_campus_id_fkey', 'user_roles_user_id_fkey')) = 5,
  'noms des relations utilisés par le frontend');
reset role; select tests.login(:'alice'); set role authenticated;

-- Annonces
reset role; select tests.login(:'adm'); set role authenticated;
insert into public.announcements (title, content, category) values ('[FICTIF] Brouillon', 'Contenu de démonstration.', 'news');
insert into public.announcements (title, content, category, is_published) values ('[FICTIF] Publiée', 'Contenu de démonstration.', 'news', true);
reset role; select tests.login(:'bob'); set role authenticated;
select tests.rows('select * from public.announcements', 1, 'étudiant : seulement les annonces publiées');
reset role; select tests.login(:'adm'); set role authenticated;
select tests.rows('delete from public.announcements', 1, 'seul le brouillon est supprimable');

-- Désactivation et retrait de rôle
select public.assign_report(id, :'mgr2') from public.reports where status = 'pending' limit 1;
select public.admin_set_role(:'mgr2', 'student');
select tests.rows('select * from public.reports where assigned_to is not null and status = ''pending''', 0, 'rôle retiré : dossiers ouverts désaffectés');
select public.admin_set_active(:'alice', false);
reset role; select tests.login(:'alice'); set role authenticated;
select tests.rows('select * from public.reports', 0, 'compte désactivé : plus de signalements');
select tests.rows('select * from storage.objects', 0, 'compte désactivé : plus de photos');
select tests.rows('select * from public.profiles', 1, 'compte désactivé : lit son profil (message d''information)');
select tests.rows($q$update public.profiles set phone = '1'$q$, 0, 'compte désactivé : ne modifie rien');

-- RLS partout
reset role;
select tests.ok(not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity), 'RLS active sur toutes les tables publiques');

-- Périmètre par site
reset role;
select id as autre from public.campuses where name = 'Site du 22' \gset
\set sadm '00000000-0000-0000-0000-0000000000f1'
\set loin '00000000-0000-0000-0000-0000000000f2'
insert into auth.users values (:'sadm', 'sadm@test.local', '{}'), (:'loin', 'loin@test.local', '{}');
update public.user_roles set role = 'admin', campus_id = :'autre' where user_id = :'sadm';
update public.profiles set campus_id = :'autre' where id = :'loin';
insert into public.reports (user_id, category_id, campus_id, title, description, location_details)
values (:'loin', :'cat', :'autre', 'Dossier du site du 22', 'Description du dossier de l''autre site.', 'Bâtiment A');
select count(*) as total_autre from public.reports where campus_id = :'autre' \gset
select id as r_nasso from public.reports where campus_id = :'campus' limit 1 \gset
set role authenticated;
select tests.login(:'sadm');
select tests.rows('select * from public.reports', :total_autre, 'admin de site : seulement les dossiers de son site');
select tests.rows(format('select * from public.profiles where id = %L', :'bob'), 0, 'admin de site : pas les profils des autres sites');
select tests.ok((public.admin_stats() ->> 'total')::int = :total_autre, 'admin de site : statistiques de son site');
select tests.ok(jsonb_array_length(public.admin_stats() -> 'by_campus') = 1, 'admin de site : un seul site dans les statistiques');
select tests.fails(format('select public.change_report_status(%L, %L, %L)', :'r_nasso', 'rejected', 'x'), 'NOT_ALLOWED', 'admin de site : ne traite pas un autre site');
select tests.fails(format('select public.assign_report(%L, null)', :'r_nasso'), 'NOT_ALLOWED', 'admin de site : n''affecte pas un autre site');
select tests.rows(format('select * from public.report_people(%L)', :'r_nasso'), 0, 'admin de site : pas les noms d''un autre site');
select tests.fails(format('select public.admin_set_role(%L, %L)', :'loin', 'admin'), 'NOT_ALLOWED', 'admin de site : ne nomme pas d''administrateur');
select tests.fails(format('select public.admin_set_active(%L, false)', :'bob'), 'NOT_ALLOWED', 'admin de site : ne désactive pas un autre site');
select tests.fails(format('select public.admin_set_role(%L, %L)', :'adm', 'student'), 'NOT_ALLOWED', 'admin de site : ne touche pas à l''administrateur général');
select tests.fails(format('update public.user_roles set campus_id = null where user_id = %L', :'sadm'), 'permission denied', 'admin de site : ne change pas son périmètre');
select tests.fails('insert into public.campuses (name) values (''Pirate'')', 'row-level security', 'admin de site : ne crée pas de site');
select tests.login(:'adm');
select public.admin_set_role(:'loin', 'admin');
select tests.ok((select campus_id from public.user_roles where user_id = :'loin') = :'autre', 'nomination : limitée au site du profil');

-- Entraide
reset role;
update public.profiles set campus_id = :'campus', first_name = 'Alice', last_name = 'Sawadogo' where id = :'alice';
update public.profiles set campus_id = :'campus', is_active = true where id = :'bob';
update public.profiles set is_active = true where id = :'alice';
update public.user_roles set role = 'student', campus_id = null where user_id in (:'alice', :'bob');
\set p1 '00000000-0000-0000-0000-0000000000b1'
set role authenticated;
select tests.login(:'alice');
insert into public.help_posts (id, category, title, content) values (:'p1', 'subject_help', 'Aide en algèbre', 'Je cherche de l''aide en algèbre linéaire.');
select tests.ok((select author_name = 'Alice S.' from public.help_posts where id = :'p1'), 'entraide : nom abrégé fixé par la base');
select tests.fails('insert into public.help_posts (category, title, content, author_name) values (''experience'',''Titre test'',''Contenu assez long'',''Recteur'')', 'permission denied', 'entraide : nom non falsifiable');
select tests.fails(format('insert into public.content_flags (post_id, reason) values (%L, %L)', :'p1', 'mon propre texte'), 'row-level security', 'entraide : on ne signale pas sa publication');
insert into public.help_posts (category, title, content) values ('experience', 'Deuxième titre', 'Contenu assez long'), ('experience', 'Troisième titre', 'Contenu assez long');
select tests.fails('insert into public.help_posts (category, title, content) values (''experience'',''Quatrième titre'',''Contenu assez long'')', 'POST_DAILY_LIMIT', 'entraide : 3 publications par 24 h');
select tests.login(:'bob');
select tests.rows(format('select * from public.help_posts where id = %L', :'p1'), 1, 'entraide : visible par un autre étudiant');
insert into public.help_replies (post_id, content) values (:'p1', 'Je peux t''aider.');
insert into public.content_flags (post_id, reason) values (:'p1', 'Contenu inapproprié');
select tests.fails(format('insert into public.content_flags (post_id, reason) values (%L, %L)', :'p1', 'encore une fois'), 'duplicate key', 'entraide : un signalement par personne');
select tests.fails(format('select public.moderate_content(%L, null, true)', :'p1'), 'NOT_ALLOWED', 'entraide : un étudiant ne modère pas');
select tests.fails(format('select public.remove_my_content(%L, null)', :'p1'), 'NOT_ALLOWED', 'entraide : on ne retire pas le texte d''autrui');
select tests.login(:'mgr');
select tests.rows('select * from public.help_posts', 0, 'entraide : fermée aux responsables');
select tests.login(:'sadm');
select tests.rows('select * from public.content_flags', 0, 'entraide : pas les signalements d''un autre site');
select tests.fails(format('select public.moderate_content(%L, null, true)', :'p1'), 'NOT_ALLOWED', 'entraide : pas de modération d''un autre site');
select tests.login(:'adm');
select tests.rows('select * from public.content_flags where status = ''open''', 1, 'entraide : l''administrateur voit le signalement');
select public.moderate_content(:'p1', null, true);
select tests.rows('select * from public.content_flags where status = ''open''', 0, 'entraide : signalement clos après modération');
select tests.login(:'bob');
select tests.rows(format('select * from public.help_posts where id = %L', :'p1'), 0, 'entraide : publication masquée invisible');
select tests.login(:'alice');
select tests.rows(format('select * from public.help_posts where id = %L and is_hidden', :'p1'), 1, 'entraide : l''auteur sait qu''elle est masquée');
select public.remove_my_content(:'p1', null);
select tests.rows(format('select * from public.help_posts where id = %L', :'p1'), 0, 'entraide : retirée par son auteur');
select tests.fails('insert into public.help_posts (category, title, content) values (''experience'',''Après retrait'',''Contenu assez long'')', 'POST_DAILY_LIMIT', 'entraide : retirer ne remet pas la limite à zéro');
