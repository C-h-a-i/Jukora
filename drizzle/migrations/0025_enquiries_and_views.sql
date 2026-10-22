-- 0019: parent enquiries (the tutor's pipeline) and a privacy-friendly daily profile view count.
-- Safe to run more than once.

-------------------------------------------------------------------------------
-- Enquiries: created by parents through create_enquiry() (no sign-in), visible only to that tutor.
-- Pipeline: new -> contacted -> demo -> joined, or lost at any point.
-------------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  parent_name text not null check (length(trim(parent_name)) between 2 and 60),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  grade smallint check (grade is null or grade between 0 and 13),
  subject text not null default '' check (length(subject) <= 40),
  place text not null default '' check (length(place) <= 100),
  level text check (level is null or level in ('struggling', 'average', 'top')),
  mode text check (mode is null or mode in ('home', 'centre', 'online')),
  preferred_time text not null default '' check (length(preferred_time) <= 60),
  message text not null default '' check (length(message) <= 500),
  consent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'demo', 'joined', 'lost')),
  status_at timestamptz not null default now(),
  student_id uuid references public.students(id) on delete set null
);
create index if not exists enquiries_tutor_idx on public.enquiries (tutor_id, created_at desc);
create index if not exists enquiries_phone_idx on public.enquiries (phone, created_at desc);

alter table public.enquiries enable row level security;
revoke all on public.enquiries from anon, authenticated;
grant select, delete on public.enquiries to authenticated;
grant update (status, student_id) on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
drop policy if exists "tutor reads own enquiries" on public.enquiries;
drop policy if exists "tutor updates own enquiries" on public.enquiries;
drop policy if exists "tutor deletes own enquiries" on public.enquiries;
create policy "tutor reads own enquiries" on public.enquiries for select to authenticated using (tutor_id = auth.uid());
create policy "tutor updates own enquiries" on public.enquiries for update to authenticated
  using (tutor_id = auth.uid()) with check (tutor_id = auth.uid()
    and (student_id is null or exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid())));
create policy "tutor deletes own enquiries" on public.enquiries for delete to authenticated using (tutor_id = auth.uid());

-- Stamp status changes (status_at is for "contacted 3 days ago" and the purge).
create or replace function public.enquiries_status_stamp()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.status is distinct from old.status then new.status_at := now(); end if;
  return new;
end $$;
drop trigger if exists enquiries_status_stamp on public.enquiries;
create trigger enquiries_status_stamp before update on public.enquiries for each row execute function public.enquiries_status_stamp();

-- Old enquiries are deleted: finished ones (joined/lost) after 6 months, anything after 12 months.
create or replace function public.purge_old_enquiries()
returns int language sql volatile security definer set search_path = public as $$
  with d as (
    delete from public.enquiries
    where (status in ('joined', 'lost') and status_at < now() - interval '6 months')
       or created_at < now() - interval '12 months'
    returning 1)
  select count(*)::int from d
$$;
revoke execute on function public.purge_old_enquiries() from public, anon, authenticated;
grant execute on function public.purge_old_enquiries() to service_role;

-- A parent enquires from the tutor's page. The app then opens WhatsApp with the same details.
-- Rate limits: 1 per phone per tutor per day (repeat returns ok without a new row),
-- 5 per phone per day overall, 100 per tutor per day.
create or replace function public.create_enquiry(
  _slug text, _name text, _phone text, _consent boolean,
  _grade int default null, _subject text default '', _place text default '',
  _level text default null, _mode text default null, _preferred_time text default '', _message text default ''
)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  ph text := regexp_replace(regexp_replace(coalesce(_phone, ''), '\D', '', 'g'), '^(91|0)(?=\d{10}$)', '');
  tid uuid;
begin
  select tp.user_id into tid from public.tutor_profiles tp
  where tp.slug = lower(_slug) and tp.published and public.can_write(tp.user_id);
  if tid is null then return jsonb_build_object('ok', false, 'error', 'tutor'); end if;
  if coalesce(_consent, false) is not true then return jsonb_build_object('ok', false, 'error', 'consent'); end if;
  if ph !~ '^[6-9][0-9]{9}$' then return jsonb_build_object('ok', false, 'error', 'phone'); end if;
  if length(trim(coalesce(_name, ''))) < 2 then return jsonb_build_object('ok', false, 'error', 'name'); end if;

  perform public.purge_old_enquiries();

  if exists (select 1 from public.enquiries where tutor_id = tid and phone = ph and created_at > now() - interval '1 day') then
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;
  if (select count(*) from public.enquiries where phone = ph and created_at > now() - interval '1 day') >= 5
     or (select count(*) from public.enquiries where tutor_id = tid and created_at > now() - interval '1 day') >= 100 then
    return jsonb_build_object('ok', false, 'error', 'rate');
  end if;

  insert into public.enquiries (tutor_id, parent_name, phone, grade, subject, place, level, mode, preferred_time, message)
  values (tid, left(trim(_name), 60), ph, case when _grade between 0 and 13 then _grade end,
    left(trim(coalesce(_subject, '')), 40), left(trim(coalesce(_place, '')), 100),
    case when _level in ('struggling', 'average', 'top') then _level end,
    case when _mode in ('home', 'centre', 'online') then _mode end,
    left(trim(coalesce(_preferred_time, '')), 60), left(trim(coalesce(_message, '')), 500));
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.create_enquiry(text, text, text, boolean, int, text, text, text, text, text, text) from public;
grant execute on function public.create_enquiry(text, text, text, boolean, int, text, text, text, text, text, text) to anon, authenticated;

-------------------------------------------------------------------------------
-- Profile views: one count per visitor per tutor per day. The browser sends a random ID it keeps
-- locally; we store only a SHA-256 hash of (ID, tutor, day), never IP addresses. Hashes older than
-- 2 days are deleted; only the daily totals are kept.
-------------------------------------------------------------------------------
create table if not exists public.profile_views (
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  views int not null default 0,
  primary key (tutor_id, day)
);
create table if not exists public.profile_view_hits (
  hash text primary key,
  day date not null
);
create index if not exists profile_view_hits_day_idx on public.profile_view_hits (day);

alter table public.profile_views enable row level security;
alter table public.profile_view_hits enable row level security;
revoke all on public.profile_views, public.profile_view_hits from anon, authenticated;
grant select on public.profile_views to authenticated;
grant all on public.profile_views, public.profile_view_hits to service_role;
drop policy if exists "tutor reads own views" on public.profile_views;
create policy "tutor reads own views" on public.profile_views for select to authenticated using (tutor_id = auth.uid());

create or replace function public.record_profile_view(_slug text, _visitor text)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  tid uuid;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  h text;
begin
  if _visitor is null or _visitor !~ '^[A-Za-z0-9-]{16,64}$' then return; end if;
  select tp.user_id into tid from public.tutor_profiles tp
  where tp.slug = lower(_slug) and tp.published and public.can_write(tp.user_id);
  if tid is null or tid = auth.uid() then return; end if; -- the tutor viewing their own page doesn't count
  h := encode(sha256(convert_to(_visitor || '|' || tid::text || '|' || today::text, 'UTF8')), 'hex');
  delete from public.profile_view_hits where day < today - 1;
  insert into public.profile_view_hits (hash, day) values (h, today) on conflict do nothing;
  if found then
    insert into public.profile_views (tutor_id, day, views) values (tid, today, 1)
    on conflict (tutor_id, day) do update set views = public.profile_views.views + 1;
  end if;
end $$;
revoke execute on function public.record_profile_view(text, text) from public;
grant execute on function public.record_profile_view(text, text) to anon, authenticated;

-- Home screen numbers for the signed-in tutor.
create or replace function public.get_my_growth()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'views_7d', coalesce((select sum(views) from public.profile_views where tutor_id = auth.uid() and day > current_date - 7), 0),
    'views_30d', coalesce((select sum(views) from public.profile_views where tutor_id = auth.uid() and day > current_date - 30), 0),
    'enquiries_30d', (select count(*) from public.enquiries where tutor_id = auth.uid() and created_at > now() - interval '30 days'),
    'by_status', coalesce((select jsonb_object_agg(status, n) from (
        select status, count(*) as n from public.enquiries where tutor_id = auth.uid() group by status) x), '{}'::jsonb)
  )
$$;
revoke execute on function public.get_my_growth() from public;
grant execute on function public.get_my_growth() to authenticated;
