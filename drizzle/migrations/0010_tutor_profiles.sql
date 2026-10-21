-- 0010: public tutor profile pages (getfeebook.in/t/<slug>)
-- Tutors fill in a rich profile and choose a link. Parents see it without signing in,
-- but only through get_public_profile(), and only once the tutor publishes it.

create table if not exists public.tutor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  slug text unique check (slug is null or slug ~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$'),
  published boolean not null default false,
  photo_url text check (photo_url is null or length(photo_url) <= 500),
  headline text not null default '' check (length(headline) <= 120),
  bio text not null default '' check (length(bio) <= 1500),
  experience_years integer check (experience_years is null or experience_years between 0 and 60),
  qualifications text not null default '' check (length(qualifications) <= 300),
  subjects text[] not null default '{}' check (cardinality(subjects) <= 20),
  classes text[] not null default '{}' check (cardinality(classes) <= 10),
  boards text[] not null default '{}' check (cardinality(boards) <= 10),
  languages text[] not null default '{}' check (cardinality(languages) <= 10),
  strengths text[] not null default '{}' check (cardinality(strengths) <= 4),
  strengths_note text not null default '' check (length(strengths_note) <= 600),
  modes text[] not null default '{}' check (cardinality(modes) <= 5),
  area text not null default '' check (length(area) <= 80),
  society text not null default '' check (length(society) <= 80),
  city text not null default 'Bengaluru' check (length(city) <= 60),
  timings text not null default '' check (length(timings) <= 200),
  batch_size text not null default '' check (batch_size in ('', 'one', 'small', 'large')),
  fee_from integer check (fee_from is null or fee_from between 0 and 1000000),
  fee_to integer check (fee_to is null or fee_to between 0 and 1000000),
  fee_note text not null default '' check (length(fee_note) <= 200),
  achievements text not null default '' check (length(achievements) <= 800),
  enquiry_phone text check (enquiry_phone is null or enquiry_phone ~ '^[6-9][0-9]{9}$'),
  show_schools boolean not null default false,
  show_societies boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.tutor_profiles to authenticated;
grant all on public.tutor_profiles to service_role;
alter table public.tutor_profiles enable row level security;

drop policy if exists "own profile page read" on public.tutor_profiles;
drop policy if exists "own profile page insert" on public.tutor_profiles;
drop policy if exists "own profile page update" on public.tutor_profiles;
drop policy if exists "own profile page delete" on public.tutor_profiles;
create policy "own profile page read" on public.tutor_profiles for select to authenticated using (auth.uid() = user_id);
create policy "own profile page insert" on public.tutor_profiles for insert to authenticated with check (auth.uid() = user_id);
create policy "own profile page update" on public.tutor_profiles for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own profile page delete" on public.tutor_profiles for delete to authenticated using (auth.uid() = user_id);

-- Where each student studies and lives (optional). Never shown individually; only counted per school/society.
alter table public.students add column if not exists school text check (school is null or length(school) <= 100);
alter table public.students add column if not exists society text check (society is null or length(society) <= 100);

-- Is a profile link free? (Signed-in tutors only.)
create or replace function public.is_slug_available(_slug text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.tutor_profiles where slug = lower(_slug) and user_id <> auth.uid())
$$;
revoke execute on function public.is_slug_available(text) from public, anon;
grant execute on function public.is_slug_available(text) to authenticated;

-- The public profile. Returns nothing unless the tutor has published it.
-- Schools and societies appear only if the tutor opted in, and only where 2+ active students share them.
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
    'active_students', (select count(*) from public.students s where s.user_id = tp.user_id and s.active),
    'schools', case when tp.show_schools then coalesce((
        select jsonb_agg(x.label order by x.n desc, x.label) from (
          select min(trim(s.school)) as label, count(*) as n
          from public.students s
          where s.user_id = tp.user_id and s.active and coalesce(trim(s.school), '') <> ''
          group by lower(regexp_replace(trim(s.school), '\s+', ' ', 'g'))
          having count(*) >= 2
          limit 8
        ) x), '[]'::jsonb) else '[]'::jsonb end,
    'societies', case when tp.show_societies then coalesce((
        select jsonb_agg(x.label order by x.n desc, x.label) from (
          select min(trim(s.society)) as label, count(*) as n
          from public.students s
          where s.user_id = tp.user_id and s.active and coalesce(trim(s.society), '') <> ''
          group by lower(regexp_replace(trim(s.society), '\s+', ' ', 'g'))
          having count(*) >= 2
          limit 8
        ) x), '[]'::jsonb) else '[]'::jsonb end
  )
  from public.tutor_profiles tp
  join public.profiles p on p.id = tp.user_id
  where tp.slug = lower(_slug) and tp.published
$$;
revoke execute on function public.get_public_profile(text) from public;
grant execute on function public.get_public_profile(text) to anon, authenticated;

-- Profile photos: public to view, each tutor can only write inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "profile photo upload own" on storage.objects;
drop policy if exists "profile photo update own" on storage.objects;
drop policy if exists "profile photo delete own" on storage.objects;
create policy "profile photo upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "profile photo update own" on storage.objects for update to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "profile photo delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
