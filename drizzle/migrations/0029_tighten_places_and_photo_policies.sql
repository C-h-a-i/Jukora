DROP POLICY IF EXISTS "anyone reads" ON public.schools;
DROP POLICY IF EXISTS "anyone reads" ON public.societies;

DROP POLICY IF EXISTS "profile photo upload own" ON storage.objects;
DROP POLICY IF EXISTS "profile photo update own" ON storage.objects;
DROP POLICY IF EXISTS "profile photo delete own" ON storage.objects;
DROP POLICY IF EXISTS "profile photo read own" ON storage.objects;

CREATE POLICY "profile photo upload own" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-photos'
  AND owner_id = (select auth.uid()::text)
  AND (storage.foldername(name))[1] = (SELECT p.photo_key::text FROM public.profiles p WHERE p.id = (select auth.uid())));

CREATE POLICY "profile photo update own" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'profile-photos'
  AND owner_id = (select auth.uid()::text)
  AND (storage.foldername(name))[1] = (SELECT p.photo_key::text FROM public.profiles p WHERE p.id = (select auth.uid())))
WITH CHECK (bucket_id = 'profile-photos'
  AND owner_id = (select auth.uid()::text)
  AND (storage.foldername(name))[1] = (SELECT p.photo_key::text FROM public.profiles p WHERE p.id = (select auth.uid())));

CREATE POLICY "profile photo delete own" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-photos'
  AND owner_id = (select auth.uid()::text)
  AND (storage.foldername(name))[1] = ANY (ARRAY[(SELECT p.photo_key::text FROM public.profiles p WHERE p.id = (select auth.uid())), (select auth.uid()::text)]));

CREATE POLICY "profile photo read own" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'profile-photos'
  AND owner_id = (select auth.uid()::text)
  AND (storage.foldername(name))[1] = ANY (ARRAY[(SELECT p.photo_key::text FROM public.profiles p WHERE p.id = (select auth.uid())), (select auth.uid()::text)]));