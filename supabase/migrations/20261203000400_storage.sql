insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('report-photos', 'report-photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', false, 1048576, array['image/jpeg', 'image/png', 'image/webp']),
  ('announcement-images', 'announcement-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- Convention de chemin : <identifiant utilisateur>/<fichier>
create policy report_photos_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'report-photos' and app.current_role() = 'student'
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy report_photos_read on storage.objects for select to authenticated using (
  bucket_id = 'report-photos' and app.current_role() is not null
  and ((storage.foldername(name))[1] = auth.uid()::text
       or exists (select 1 from public.reports r where r.image_path = storage.objects.name))
);
-- Seule une photo non rattachée à un signalement peut être retirée par son auteur.
create policy report_photos_delete_orphan on storage.objects for delete to authenticated using (
  bucket_id = 'report-photos' and (storage.foldername(name))[1] = auth.uid()::text
  and not exists (select 1 from public.reports r where r.image_path = storage.objects.name)
);

create policy avatars_own on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and app.current_role() is not null and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and app.current_role() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy announcement_images_admin on storage.objects for all to authenticated
  using (bucket_id = 'announcement-images' and app.current_role() = 'admin')
  with check (bucket_id = 'announcement-images' and app.current_role() = 'admin');
