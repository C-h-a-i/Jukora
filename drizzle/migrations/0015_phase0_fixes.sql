-- 0013: Phase 0 fixes. Safe to run more than once.

-------------------------------------------------------------------------------
-- 1. Internal helpers aren't callable by the public.
-------------------------------------------------------------------------------
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.can_write(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.can_write(uuid) to authenticated, service_role;

-------------------------------------------------------------------------------
-- 2. Parent consent on students.
--    consent_method: how the parent agreed to FeeBook storing these details.
--    consent_at:     set by the server, never by the app.
--    listing_consent: the parent also agreed this child may be counted (anonymously)
--                     in public school/society badges and retention numbers.
-------------------------------------------------------------------------------
alter table public.students add column if not exists consent_at timestamptz;
alter table public.students add column if not exists consent_method text;
alter table public.students add column if not exists listing_consent boolean not null default false;
alter table public.students drop constraint if exists students_consent_method_check;
alter table public.students add constraint students_consent_method_check
  check (consent_method is null or consent_method in ('verbal', 'written', 'whatsapp', 'import_attestation'));

create or replace function public.students_consent_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.consent_method is null then
      raise exception 'Parent consent is required to add a student' using errcode = 'check_violation';
    end if;
    new.consent_at := now();
  else
    if new.consent_method is null and old.consent_method is not null then
      raise exception 'Consent cannot be removed; delete the student instead' using errcode = 'check_violation';
    end if;
    new.consent_at := case
      when new.consent_method is distinct from old.consent_method then now()
      else old.consent_at end;
    if new.listing_consent and new.consent_method is null then
      new.listing_consent := false;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists students_consent_guard on public.students;
create trigger students_consent_guard before insert or update on public.students
  for each row execute function public.students_consent_guard();

-------------------------------------------------------------------------------
-- 3. Deleting a student keeps an anonymous record of the months they paid,
--    so deleting students who left can't inflate retention. No names or numbers kept.
-------------------------------------------------------------------------------
create table if not exists public.retention_archive (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  paid_months date[] not null,
  completed boolean not null default false,
  listed boolean not null default false,
  archived_at timestamptz not null default now()
);
alter table public.retention_archive enable row level security;
grant all on public.retention_archive to service_role;
create index if not exists retention_archive_user_idx on public.retention_archive(user_id);

create or replace function public.archive_student_months()
returns trigger language plpgsql security definer set search_path = public as $$
declare months date[];
begin
  select array_agg(distinct date_trunc('month', p.month)::date order by date_trunc('month', p.month)::date)
    into months
  from public.payments p
  where p.student_id = old.id and p.amount > 0
    and p.month >= date_trunc('month', old.created_at)::date
    and p.month <= date_trunc('month', now())::date;
  if months is not null then
    insert into public.retention_archive (user_id, paid_months, completed, listed)
    values (old.user_id, months, coalesce(old.left_reason, '') = 'completed', old.listing_consent);
  end if;
  return old;
end $$;
drop trigger if exists archive_student_months on public.students;
create trigger archive_student_months before delete on public.students
  for each row execute function public.archive_student_months();

-------------------------------------------------------------------------------
-- 4. Retention counts only students whose parents agreed to listing (plus their
--    anonymous archive rows).
-------------------------------------------------------------------------------
create or replace function public.retention_stats(_uid uuid, _today date default current_date)
returns jsonb language sql stable security definer set search_path = public as $$
  with
  this_month as (select date_trunc('month', _today)::date as m),
  paid as (
    select distinct p.student_id::text as sid, date_trunc('month', p.month)::date as m,
           coalesce(s.left_reason, '') = 'completed' as completed
    from public.payments p
    join public.students s on s.id = p.student_id and s.user_id = _uid and s.listing_consent
    cross join this_month tm
    where p.user_id = _uid
      and p.amount > 0
      and p.month >= date_trunc('month', s.created_at)::date
      and p.month <= tm.m
      and p.created_at <= (_today + 1)
    union
    select 'archive-' || a.id, am.month, a.completed
    from public.retention_archive a
    cross join lateral unnest(a.paid_months) as am(month)
    cross join this_month tm
    where a.user_id = _uid and a.listed and am.month <= tm.m
  ),
  span as (
    select sid, min(m) as first_m,
      ((extract(year from max(m)) * 12 + extract(month from max(m)))
        - (extract(year from min(m)) * 12 + extract(month from min(m))) + 1)::int as months
    from paid group by sid
  ),
  hist as (select min(first_m) as since, count(*) as n, avg(months) as avg_months from span),
  yr as (
    select case when extract(month from _today) >= 7 then extract(year from _today)::int
                else extract(year from _today)::int - 1 end as y
  ),
  cohort as (
    select distinct p.sid from paid p cross join yr
    where p.m between make_date(yr.y, 1, 1) and make_date(yr.y, 3, 1) and not p.completed
  ),
  came_back as (
    select distinct p.sid from paid p cross join yr
    where p.m between make_date(yr.y, 4, 1) and make_date(yr.y, 9, 1)
      and p.sid in (select sid from cohort)
  ),
  counts as (select (select count(*) from cohort) as cohort_n, (select count(*) from came_back) as back_n)
  select jsonb_build_object(
    'tracked_since', hist.since,
    'students_counted', hist.n,
    'avg_stay_months',
      case when hist.n >= 5 and hist.since <= ((select m from this_month) - interval '11 months')::date
           then round(hist.avg_months)::int end,
    'reenrol_year', (select y from yr),
    'reenrol_cohort', counts.cohort_n,
    'reenrol_pct', case when counts.cohort_n >= 5 then round(100.0 * counts.back_n / counts.cohort_n)::int end
  )
  from hist, counts
$$;
revoke execute on function public.retention_stats(uuid, date) from public, anon, authenticated;

-------------------------------------------------------------------------------
-- 5. Profile photos: random folder key, URL must be our own bucket.
-------------------------------------------------------------------------------
alter table public.profiles add column if not exists photo_key uuid not null default gen_random_uuid();
create unique index if not exists profiles_photo_key_idx on public.profiles(photo_key);

create or replace function public.profiles_lock_photo_key()
returns trigger language plpgsql set search_path = public as $$
begin
  new.photo_key := old.photo_key;
  return new;
end $$;
drop trigger if exists profiles_lock_photo_key on public.profiles;
create trigger profiles_lock_photo_key before update on public.profiles
  for each row execute function public.profiles_lock_photo_key();

alter table public.tutor_profiles drop constraint if exists tutor_profiles_photo_url_own_bucket;
update public.tutor_profiles set photo_url = null
  where photo_url is not null
    and photo_url !~ '^https://bgnxrbrlhmwxwaqtcerg\.supabase\.co/storage/v1/object/public/profile-photos/[A-Za-z0-9-]+/[A-Za-z0-9._-]+$';
alter table public.tutor_profiles add constraint tutor_profiles_photo_url_own_bucket
  check (photo_url is null or photo_url ~ '^https://bgnxrbrlhmwxwaqtcerg\.supabase\.co/storage/v1/object/public/profile-photos/[A-Za-z0-9-]+/[A-Za-z0-9._-]+$');

-- Storage policies, redone so this file is safe to re-run (0012's weren't).
-- New uploads go in the tutor's random photo_key folder; the old user-id folder is
-- still allowed for reading and deleting legacy photos.
drop policy if exists "profile photo upload own" on storage.objects;
drop policy if exists "profile photo update own" on storage.objects;
drop policy if exists "profile photo delete own" on storage.objects;
drop policy if exists "profile photo read own" on storage.objects;
drop policy if exists "profile photo allowed types insert" on storage.objects;
drop policy if exists "profile photo allowed types update" on storage.objects;

create policy "profile photo upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select photo_key::text from public.profiles where id = auth.uid()));
create policy "profile photo update own" on storage.objects for update to authenticated
  using (bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select photo_key::text from public.profiles where id = auth.uid()));
create policy "profile photo delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] in ((select photo_key::text from public.profiles where id = auth.uid()), auth.uid()::text));
create policy "profile photo read own" on storage.objects for select to authenticated
  using (bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] in ((select photo_key::text from public.profiles where id = auth.uid()), auth.uid()::text));
create policy "profile photo allowed types insert" on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'profile-photos' or (metadata->>'mimetype') in ('image/jpeg', 'image/png', 'image/webp'));
create policy "profile photo allowed types update" on storage.objects as restrictive for update to authenticated
  using (true)
  with check (bucket_id <> 'profile-photos' or (metadata->>'mimetype') in ('image/jpeg', 'image/png', 'image/webp'));

-------------------------------------------------------------------------------
-- 6. Publishing rules enforced by the database, and expired plans can't edit.
-------------------------------------------------------------------------------
update public.tutor_profiles set published = false
  where published and not (
    slug is not null and cardinality(subjects) > 0 and cardinality(classes) > 0
    and length(trim(area)) > 0 and enquiry_phone ~ '^[6-9][0-9]{9}$');
alter table public.tutor_profiles drop constraint if exists tutor_profiles_publish_requirements;
alter table public.tutor_profiles add constraint tutor_profiles_publish_requirements check (
  not published or (
    slug is not null and cardinality(subjects) > 0 and cardinality(classes) > 0
    and length(trim(area)) > 0 and enquiry_phone ~ '^[6-9][0-9]{9}$'));

drop policy if exists "own profile page insert" on public.tutor_profiles;
drop policy if exists "own profile page update" on public.tutor_profiles;
drop policy if exists "own profile page delete" on public.tutor_profiles;
create policy "own profile page insert" on public.tutor_profiles for insert to authenticated
  with check (auth.uid() = user_id and public.can_write(auth.uid()));
create policy "own profile page update" on public.tutor_profiles for update to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid())) with check (auth.uid() = user_id);
create policy "own profile page delete" on public.tutor_profiles for delete to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()));

-------------------------------------------------------------------------------
-- 7. Public profile: only published tutors with an active plan; student count only
--    when 3 or more; badges and retention only from students with listing consent.
-------------------------------------------------------------------------------
create or replace function public.get_public_profile(_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'slug', tp.slug,
    'name', coalesce(nullif(p.full_name, ''), 'Tutor'),
    'photo_url', tp.photo_url,
    'headline', tp.headline,
    'bio', tp.bio,
    'experience_years', tp.experience_years,
    'qualifications', tp.qualifications,
    'subjects', tp.subjects,
    'classes', tp.classes,
    'boards', tp.boards,
    'languages', tp.languages,
    'strengths', tp.strengths,
    'strengths_note', tp.strengths_note,
    'modes', tp.modes,
    'area', tp.area,
    'society', tp.society,
    'city', tp.city,
    'timings', tp.timings,
    'batch_size', tp.batch_size,
    'fee_from', tp.fee_from,
    'fee_to', tp.fee_to,
    'fee_note', tp.fee_note,
    'achievements', tp.achievements,
    'enquiry_phone', tp.enquiry_phone,
    'member_since', tp.created_at,
    'active_students', (select case when count(*) >= 3 then count(*) end
                        from public.students s where s.user_id = tp.user_id and s.active),
    'retention', case when tp.show_retention then public.retention_stats(tp.user_id) end,
    'schools', case when tp.show_schools then coalesce((
        select jsonb_agg(x.label order by x.n desc, x.label) from (
          select min(trim(s.school)) as label, count(*) as n
          from public.students s
          where s.user_id = tp.user_id and s.active and s.listing_consent and coalesce(trim(s.school), '') <> ''
          group by lower(regexp_replace(trim(s.school), '\s+', ' ', 'g'))
          having count(*) >= 2
          limit 8
        ) x), '[]'::jsonb) else '[]'::jsonb end,
    'societies', case when tp.show_societies then coalesce((
        select jsonb_agg(x.label order by x.n desc, x.label) from (
          select min(trim(s.society)) as label, count(*) as n
          from public.students s
          where s.user_id = tp.user_id and s.active and s.listing_consent and coalesce(trim(s.society), '') <> ''
          group by lower(regexp_replace(trim(s.society), '\s+', ' ', 'g'))
          having count(*) >= 2
          limit 8
        ) x), '[]'::jsonb) else '[]'::jsonb end
  )
  from public.tutor_profiles tp
  join public.profiles p on p.id = tp.user_id
  where tp.slug = lower(_slug) and tp.published and public.can_write(tp.user_id)
$$;
revoke execute on function public.get_public_profile(text) from public;
grant execute on function public.get_public_profile(text) to anon, authenticated;

-------------------------------------------------------------------------------
-- 8. Payment-screenshot email: only for the user's own pending payment, only once.
-------------------------------------------------------------------------------
alter table public.subscription_payments add column if not exists emailed_at timestamptz;

create or replace function public.claim_payment_email(_path text)
returns uuid language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  update public.subscription_payments
    set emailed_at = now()
    where id = (
      select id from public.subscription_payments
      where user_id = auth.uid() and screenshot_path = _path and status = 'pending' and emailed_at is null
      order by created_at desc limit 1
      for update skip locked)
    returning id into pid;
  return pid;
end $$;
revoke execute on function public.claim_payment_email(text) from public, anon;
grant execute on function public.claim_payment_email(text) to authenticated;

-------------------------------------------------------------------------------
-- 9. Tutors can always delete a student (privacy), even after their plan ends.
-------------------------------------------------------------------------------
drop policy if exists "own delete" on public.students;
create policy "own delete" on public.students for delete to authenticated using (auth.uid() = user_id);
