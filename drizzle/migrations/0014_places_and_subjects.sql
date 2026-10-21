-- 0014: shared schools and societies, student grade/board, subject normalisation.
-- Safe to run more than once.

-------------------------------------------------------------------------------
-- Name normalisation: "St. Joseph's  Boys' High School" -> "st josephs boys high school"
-------------------------------------------------------------------------------
create or replace function public.normalize_place_name(_s text)
returns text language sql immutable parallel safe set search_path = public as $$
  select nullif(trim(regexp_replace(regexp_replace(lower(coalesce(_s, '')), '[''’`.]', '', 'g'), '[^a-z0-9]+', ' ', 'g')), '')
$$;

-------------------------------------------------------------------------------
-- Subject normalisation. Keep in sync with src/lib/subjects.ts (a test checks this).
-------------------------------------------------------------------------------
create or replace function public.normalize_subject(_s text)
returns text language sql immutable parallel safe set search_path = public as $$
  select case
    when k in ('maths', 'math', 'mathematics', 'mathemathics', 'ganita', 'ganit') then 'maths'
    when k in ('science', 'general science', 'gen science', 'evs', 'environmental studies', 'environmental science') then 'science'
    when k in ('physics', 'phy') then 'physics'
    when k in ('chemistry', 'chem') then 'chemistry'
    when k in ('biology', 'bio') then 'biology'
    when k in ('english', 'eng', 'english language', 'english literature') then 'english'
    when k in ('kannada', 'kan') then 'kannada'
    when k in ('hindi', 'hin') then 'hindi'
    when k in ('social science', 'social studies', 'sst', 'social', 'history', 'geography', 'civics') then 'social_science'
    when k in ('computer science', 'computers', 'computer', 'cs', 'coding', 'computer applications', 'ip', 'informatics practices') then 'computer_science'
    when k in ('accountancy', 'accounts', 'accounting') then 'accountancy'
    when k in ('economics', 'eco') then 'economics'
    when k in ('business studies', 'business', 'bst') then 'business_studies'
    when k in ('sanskrit') then 'sanskrit'
    when k in ('french') then 'french'
    when k in ('all subjects', 'all', 'every subject') then 'all_subjects'
    else nullif(regexp_replace(k, '\s+', '_', 'g'), '')
  end
  from (select trim(regexp_replace(lower(coalesce(_s, '')), '[^a-z0-9]+', ' ', 'g')) as k) x
$$;

-------------------------------------------------------------------------------
-- Schools and societies (shared lists, admin-maintained)
-------------------------------------------------------------------------------
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{1,78})[a-z0-9]$'),
  aliases text[] not null default '{}',
  area text not null default '',
  city text not null default 'Bengaluru',
  board text check (board is null or board in ('cbse', 'icse', 'state', 'ib')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists schools_normalized_name_idx on public.schools (public.normalize_place_name(name), lower(city));

create table if not exists public.societies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]([a-z0-9-]{1,78})[a-z0-9]$'),
  aliases text[] not null default '{}',
  area text not null default '',
  city text not null default 'Bengaluru',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists societies_normalized_name_idx on public.societies (public.normalize_place_name(name), lower(city));

do $$
declare t text;
begin
  foreach t in array array['schools', 'societies'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "anyone reads" on public.%I', t);
    execute format('drop policy if exists "admin writes" on public.%I', t);
    execute format('create policy "anyone reads" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "admin writes" on public.%I for all to authenticated
      using (public.has_role(auth.uid(), ''admin'')) with check (public.has_role(auth.uid(), ''admin''))', t);
  end loop;
end $$;

-- Search by name or alias: exact, then starts-with, then contains.
create or replace function public.find_schools(_q text, _limit int default 8)
returns table (id uuid, name text, slug text, area text, city text, board text, is_placeholder boolean)
language sql stable security definer set search_path = public as $$
  with q as (select public.normalize_place_name(_q) as n)
  select s.id, s.name, s.slug, s.area, s.city, s.board, s.is_placeholder
  from public.schools s, q
  where q.n is not null and length(q.n) >= 2 and (
    public.normalize_place_name(s.name) like '%' || q.n || '%'
    or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) like '%' || q.n || '%'))
  order by
    (public.normalize_place_name(s.name) = q.n or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) = q.n)) desc,
    (public.normalize_place_name(s.name) like q.n || '%' or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) like q.n || '%')) desc,
    s.is_placeholder, s.name
  limit least(greatest(coalesce(_limit, 8), 1), 20)
$$;

create or replace function public.find_societies(_q text, _limit int default 8)
returns table (id uuid, name text, slug text, area text, city text, is_placeholder boolean)
language sql stable security definer set search_path = public as $$
  with q as (select public.normalize_place_name(_q) as n)
  select s.id, s.name, s.slug, s.area, s.city, s.is_placeholder
  from public.societies s, q
  where q.n is not null and length(q.n) >= 2 and (
    public.normalize_place_name(s.name) like '%' || q.n || '%'
    or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) like '%' || q.n || '%'))
  order by
    (public.normalize_place_name(s.name) = q.n or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) = q.n)) desc,
    (public.normalize_place_name(s.name) like q.n || '%' or exists (select 1 from unnest(s.aliases) a where public.normalize_place_name(a) like q.n || '%')) desc,
    s.is_placeholder, s.name
  limit least(greatest(coalesce(_limit, 8), 1), 20)
$$;

revoke execute on function public.find_schools(text, int) from public;
revoke execute on function public.find_societies(text, int) from public;
grant execute on function public.find_schools(text, int) to anon, authenticated;
grant execute on function public.find_societies(text, int) to anon, authenticated;

-- 10 obviously fake placeholders each, so the flow works before real data is added.
-- Replace them with real schools/societies from the admin side; they're never indexed by search engines.
insert into public.schools (name, slug, area, board, is_placeholder)
select 'Example School ' || n || ' (placeholder)', 'example-school-' || n,
       (array['Jayanagar','Koramangala','Indiranagar','HSR Layout','Whitefield','Malleshwaram','JP Nagar','BTM Layout','Banashankari','Hebbal'])[n],
       (array['cbse','icse','state','cbse','icse','state','cbse','state','icse','cbse'])[n], true
from generate_series(1, 10) n
on conflict do nothing;

insert into public.societies (name, slug, area, is_placeholder)
select 'Example Apartments ' || n || ' (placeholder)', 'example-apartments-' || n,
       (array['Jayanagar','Koramangala','Indiranagar','HSR Layout','Whitefield','Malleshwaram','JP Nagar','BTM Layout','Banashankari','Hebbal'])[n], true
from generate_series(1, 10) n
on conflict do nothing;

-------------------------------------------------------------------------------
-- Students: link to the shared lists (free-text columns stay as a fallback), grade, board.
-- grade: 0 = KG / pre-school, 1–12 = class, 13 = college.
-------------------------------------------------------------------------------
alter table public.students add column if not exists school_id uuid references public.schools(id) on delete set null;
alter table public.students add column if not exists society_id uuid references public.societies(id) on delete set null;
alter table public.students add column if not exists grade smallint check (grade is null or grade between 0 and 13);
alter table public.students add column if not exists board text check (board is null or board in ('cbse', 'icse', 'state', 'ib'));
create index if not exists students_school_idx on public.students(school_id) where school_id is not null;
create index if not exists students_society_idx on public.students(society_id) where society_id is not null;

-- The tutor's own society (where they live / teach), from the shared list.
alter table public.tutor_profiles add column if not exists society_id uuid references public.societies(id) on delete set null;
