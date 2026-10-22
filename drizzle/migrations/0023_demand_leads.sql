-- 0017: "Request a tutor" leads from parents, the admin demand view, and open leads for tutors.
-- Safe to run more than once.

create table if not exists public.demand_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  parent_name text not null check (length(trim(parent_name)) between 2 and 60),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  school_id uuid references public.schools(id) on delete set null,
  society_id uuid references public.societies(id) on delete set null,
  place_text text check (place_text is null or length(place_text) <= 100),
  area text not null default '' check (length(area) <= 60),
  grade smallint check (grade is null or grade between 0 and 13),
  subject text check (subject is null or subject ~ '^[a-z0-9_]{2,40}$'),
  level text check (level is null or level in ('struggling', 'average', 'top')),
  budget_max int check (budget_max is null or budget_max between 0 and 100000),
  mode text check (mode is null or mode in ('home', 'centre', 'online')),
  note text not null default '' check (length(note) <= 300),
  consent_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'closed'))
);
create index if not exists demand_leads_open_idx on public.demand_leads (created_at desc) where status = 'open';
create index if not exists demand_leads_phone_idx on public.demand_leads (phone, created_at desc);

-- Nobody reads or writes the table directly: parents go through request_tutor(),
-- tutors through get_matching_leads(), the admin through demand_heatmap() / the admin policy.
alter table public.demand_leads enable row level security;
revoke all on public.demand_leads from anon, authenticated;
grant select, update, delete on public.demand_leads to authenticated;
grant all on public.demand_leads to service_role;
drop policy if exists "admin manages leads" on public.demand_leads;
create policy "admin manages leads" on public.demand_leads for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-------------------------------------------------------------------------------
-- request_tutor: a parent asks us to find a tutor. Consent is required (it's the reason the
-- phone number may be shown to matching tutors). Rate limits: 3 per phone per day, the same
-- request again within 7 days is not duplicated, and at most 300 requests per hour overall.
-- Leads older than 90 days are deleted here (cheap and keeps the table small).
-------------------------------------------------------------------------------
create or replace function public.request_tutor(
  _name text, _phone text, _consent boolean,
  _school text default null, _society text default null, _place text default null,
  _grade int default null, _subject text default null, _level text default null,
  _budget_max int default null, _mode text default null, _note text default ''
)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  ph text := regexp_replace(regexp_replace(coalesce(_phone, ''), '\D', '', 'g'), '^(91|0)(?=\d{10}$)', '');
  subj text := public.normalize_subject(_subject);
  sch public.schools; soc public.societies;
  existing uuid; new_id uuid;
begin
  if coalesce(_consent, false) is not true then
    return jsonb_build_object('ok', false, 'error', 'consent');
  end if;
  if ph !~ '^[6-9][0-9]{9}$' then
    return jsonb_build_object('ok', false, 'error', 'phone');
  end if;
  if length(trim(coalesce(_name, ''))) < 2 then
    return jsonb_build_object('ok', false, 'error', 'name');
  end if;

  delete from public.demand_leads where created_at < now() - interval '90 days';

  if (select count(*) from public.demand_leads where created_at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'error', 'busy');
  end if;

  select * into sch from public.schools where slug = lower(_school);
  select * into soc from public.societies where slug = lower(_society);

  select id into existing from public.demand_leads
  where phone = ph and created_at > now() - interval '7 days'
    and subject is not distinct from subj and grade is not distinct from _grade::smallint
    and school_id is not distinct from sch.id and society_id is not distinct from soc.id
  limit 1;
  if existing is not null then
    return jsonb_build_object('ok', true, 'id', existing, 'duplicate', true);
  end if;

  if (select count(*) from public.demand_leads where phone = ph and created_at > now() - interval '1 day') >= 3 then
    return jsonb_build_object('ok', false, 'error', 'rate');
  end if;

  insert into public.demand_leads (parent_name, phone, school_id, society_id, place_text, area, grade, subject, level, budget_max, mode, note)
  values (left(trim(_name), 60), ph, sch.id, soc.id,
    case when sch.id is null and soc.id is null then nullif(left(trim(coalesce(_place, '')), 100), '') end,
    left(coalesce(sch.area, soc.area, ''), 60),
    case when _grade between 0 and 13 then _grade end, subj,
    case when _level in ('struggling', 'average', 'top') then _level end,
    case when _budget_max between 0 and 100000 then _budget_max end,
    case when _mode in ('home', 'centre', 'online') then _mode end,
    left(coalesce(_note, ''), 300))
  returning id into new_id;
  return jsonb_build_object('ok', true, 'id', new_id);
end $$;
revoke execute on function public.request_tutor(text, text, boolean, text, text, text, int, text, text, int, text, text) from public;
grant execute on function public.request_tutor(text, text, boolean, text, text, text, int, text, text, int, text, text) to anon, authenticated;

-------------------------------------------------------------------------------
-- Open leads that fit the signed-in tutor: subject and class must match their profile.
-- Only for tutors with a published page and an active plan. Local leads (their society, or a
-- school/society their consenting students come from, or their area) come first.
-------------------------------------------------------------------------------
create or replace function public.get_matching_leads(_limit int default 20)
returns table (id uuid, created_at timestamptz, parent_name text, phone text, place_name text, area text,
  grade smallint, subject text, level text, budget_max int, mode text, note text, local boolean)
language sql stable security definer set search_path = public as $$
  with me as (
    select tp.*, (select array_agg(public.normalize_subject(x)) from unnest(tp.subjects) x) as subj_keys
    from public.tutor_profiles tp
    where tp.user_id = auth.uid() and tp.published and public.can_write(tp.user_id)
  ),
  my_places as (
    select distinct s.school_id as school_id, s.society_id as society_id from public.students s, me
    where s.user_id = me.user_id and s.active and s.listing_consent
  )
  select l.id, l.created_at, l.parent_name, l.phone,
    coalesce(sc.name, so.name, l.place_text) as place_name, l.area,
    l.grade, l.subject, l.level, l.budget_max, l.mode, l.note,
    (l.society_id is not distinct from me.society_id and l.society_id is not null)
      or exists (select 1 from my_places p where (p.school_id = l.school_id) or (p.society_id = l.society_id))
      or (l.area <> '' and public.normalize_place_name(l.area) = public.normalize_place_name(me.area)) as local
  from public.demand_leads l
  cross join me
  left join public.schools sc on sc.id = l.school_id
  left join public.societies so on so.id = l.society_id
  where l.status = 'open' and l.created_at > now() - interval '30 days'
    and (l.subject is null or 'all_subjects' = any(me.subj_keys) or l.subject = any(me.subj_keys))
    and (l.grade is null or cardinality(me.classes) = 0 or public.grade_band(l.grade) = any(me.classes))
  order by 13 desc, l.created_at desc
  limit least(greatest(coalesce(_limit, 20), 1), 50)
$$;
revoke execute on function public.get_matching_leads(int) from public;
grant execute on function public.get_matching_leads(int) to authenticated;

-------------------------------------------------------------------------------
-- Admin: where parents are asking, and how many live tutors could serve them.
-------------------------------------------------------------------------------
create or replace function public.demand_heatmap(_days int default 90)
returns table (place_name text, area text, subject text, band text, leads bigint, open_leads bigint, tutors bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'admin only' using errcode = '42501';
  end if;
  return query
  with l as (
    select coalesce(sc.name, so.name, d.place_text, '—') as place_name, d.area,
      coalesce(d.subject, 'any') as subject, coalesce(public.grade_band(d.grade), 'any') as band, d.status
    from public.demand_leads d
    left join public.schools sc on sc.id = d.school_id
    left join public.societies so on so.id = d.society_id
    where d.created_at > now() - make_interval(days => least(greatest(coalesce(_days, 90), 1), 365))
  ),
  g as (
    select l.place_name, l.area, l.subject, l.band, count(*) as leads, count(*) filter (where l.status = 'open') as open_leads
    from l group by 1, 2, 3, 4
  )
  select g.place_name, g.area, g.subject, g.band, g.leads, g.open_leads,
    (select count(*) from public.tutor_profiles tp
      where tp.published and public.can_write(tp.user_id)
        and (g.subject = 'any' or 'all_subjects' = any(select public.normalize_subject(x) from unnest(tp.subjects) x)
             or g.subject = any(select public.normalize_subject(x) from unnest(tp.subjects) x))
        and (g.band = 'any' or cardinality(tp.classes) = 0 or g.band = any(tp.classes))
        and (g.area = '' or public.normalize_place_name(tp.area) = public.normalize_place_name(g.area))) as tutors
  from g
  order by g.leads desc, g.place_name
  limit 500;
end $$;
revoke execute on function public.demand_heatmap(int) from public;
grant execute on function public.demand_heatmap(int) to authenticated;
