drop policy if exists "profile photo upload own" on storage.objects;
drop policy if exists "profile photo update own" on storage.objects;
drop policy if exists "profile photo delete own" on storage.objects;
create policy "profile photo upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "profile photo update own" on storage.objects for update to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "profile photo delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Owner SELECT access is required by Storage for update/upsert operations.
create policy "profile photo read own" on storage.objects for select to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Bucket settings tools do not expose allowed_mime_types. Enforce the same
-- allowlist on Storage-provided object metadata for every client insert/update.
create policy "profile photo allowed types insert" on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'profile-photos' or (metadata->>'mimetype') in ('image/jpeg', 'image/png', 'image/webp'));
create policy "profile photo allowed types update" on storage.objects as restrictive for update to authenticated
  using (true)
  with check (bucket_id <> 'profile-photos' or (metadata->>'mimetype') in ('image/jpeg', 'image/png', 'image/webp'));