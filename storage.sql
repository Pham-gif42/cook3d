-- =====================================================================
-- Cook3D — private file storage for original recipe files (Phase 2)
-- PDFs, photos and videos. Each user's files live in a folder named
-- after their user id:  cook3d-files/<user-id>/<file-id>.<ext>
-- Run after schema.sql in the same Cook3D Supabase project.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cook3d-files', 'cook3d-files', false,                 -- private bucket: no public URLs
  52428800,                                              -- 50 MB per file (raise for long videos if your plan allows)
  array['application/pdf','image/jpeg','image/png','image/webp','image/heic','image/heif','video/mp4','video/quicktime','text/plain']
)
on conflict (id) do update set public = false;

drop policy if exists "cook3d files: read own"   on storage.objects;
drop policy if exists "cook3d files: upload own" on storage.objects;
drop policy if exists "cook3d files: update own" on storage.objects;
drop policy if exists "cook3d files: delete own" on storage.objects;

create policy "cook3d files: read own" on storage.objects for select to authenticated
  using (bucket_id = 'cook3d-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "cook3d files: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'cook3d-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "cook3d files: update own" on storage.objects for update to authenticated
  using (bucket_id = 'cook3d-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'cook3d-files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "cook3d files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'cook3d-files' and (storage.foldername(name))[1] = auth.uid()::text);
