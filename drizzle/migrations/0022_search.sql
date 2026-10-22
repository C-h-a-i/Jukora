-- 0016: tutor search for parents, SEO pages and sitemap. Safe to run more than once.

-- Profile completeness (0–100), same checklist as profileCompleteness() in src/lib/profile.ts.
create or replace function public.profile_completeness(tp public.tutor_profiles)
returns int language sql immutable set search_path = public as $$
  select round(100.0 * (
      (tp.photo_url is not null)::int + (length(trim(tp.headline)) >= 10)::int + (length(trim(tp.bio)) >= 60)::int
    + (tp.experience_years is not null)::int + (length(trim(tp.qualifications)) > 0)::int
    + (cardinality(tp.subjects) > 0)::int + (cardinality(tp.classes) > 0)::int + (cardinality(tp.boards) > 0)::int
    + (cardinality(tp.languages) > 0)::int + (cardinality(tp.strengths) > 0)::int + (length(trim(tp.strengths_note)) > 0)::int
    + (cardinality(tp.modes) > 0)::int + (length(trim(tp.area)) > 0)::int + (length(trim(tp.timings)) > 0)::int
    + (tp.fee_from is not null)::int + (length(trim(tp.achievements)) > 0)::int + (tp.enquiry_phone is not null)::int
  ) / 17)::int
$$;

create or replace function public.grade_band(_grade int)
returns text language sql immutable set search_path = public as $$
  select case when _grade is null then null when _grade <= 0 then 'kg' when _grade <= 5 then '1-5'
              when _grade <= 8 then '6-8' when _grade <= 10 then '9-10' when _grade <= 12 then '11-12' else 'college' end
$$;

-- Strengths that suit each level. Keep in sync with LEVEL_STRENGTHS in src/lib/match.ts.
create or replace function public.level_strengths(_level text)
returns text[] language sql immutable set search_path = public as $$
  select case _level
    when 'struggling' then array['turnaround', 'basics', 'attention', 'homework']
    when 'average' then array['basics', 'boards_prep', 'homework', 'attention']
    when 'top' then array['toppers', 'competitive', 'boards_prep']
    else array[]::text[] end
$$;

-------------------------------------------------------------------------------
-- search_tutors: published tutors with an active plan.
-- Filters: subject, class band, budget, mode (tutors who left a field empty aren't excluded).
-- Ranking, in order: same school/society (verified from records), level fit, board,
-- same area, profile completeness, retention.
-- Returns { results: [...], alternatives: [...] }. Alternatives (tutors who miss exactly one of
-- subject/class, or are over budget) are only filled when there are fewer than 5 results.
-------------------------------------------------------------------------------
create or replace function public.search_tutors(
  _school text default null, _society text default null, _place text default null, _place_kind text default 'school',
  _grade int default null, _subject text default null, _level text default null,
  _budget_min int default null, _budget_max int default null, _mode text default null,
  _limit int default 20, _offset int default 0
)
returns jsonb language sql stable security definer set search_path = public as $$
  with
  sch as (select * from public.schools where slug = lower(_school)),
  soc as (select * from public.societies where slug = lower(_society)),
  params as (
    select
      public.normalize_subject(_subject) as subj,
      public.grade_band(_grade) as band,
      public.level_strengths(_level) as want,
      (select id from sch) as school_id,
      (select id from soc) as society_id,
      (select board from sch) as board,
      public.normalize_place_name(case when _place_kind = 'school' then _place end) as school_text,
      public.normalize_place_name(case when _place_kind = 'society' then _place end) as society_text,
      public.normalize_place_name(coalesce((select area from sch), (select area from soc))) as area_n,
      coalesce((select name from sch), (select name from soc), _place) as place_name
  ),
  t as (
    select tp.*, tp as tp_row, coalesce(nullif(p.full_name, ''), 'Tutor') as name,
      (select array_agg(public.normalize_subject(x)) from unnest(tp.subjects) x) as subj_keys
    from public.tutor_profiles tp
    join public.profiles p on p.id = tp.user_id
    where tp.published and public.can_write(tp.user_id)
  ),
  scored as (
    select t.*,
      -- verified: students with listing consent from the parent's school / society (shown only at 2+)
      (select count(*) from public.students s, params
        where s.user_id = t.user_id and s.active and s.listing_consent
          and ((params.school_id is not null and s.school_id = params.school_id)
            or (params.school_text is not null and public.normalize_place_name(s.school) = params.school_text))) as school_n,
      (select count(*) from public.students s, params
        where s.user_id = t.user_id and s.active and s.listing_consent
          and ((params.society_id is not null and s.society_id = params.society_id)
            or (params.society_text is not null and public.normalize_place_name(s.society) = params.society_text))) as society_n,
      -- self-reported: the tutor lives / teaches in that society
      exists (select 1 from params where (params.society_id is not null and t.society_id = params.society_id)
        or (params.society_text is not null and public.normalize_place_name(t.society) = params.society_text)) as same_society,
      (select coalesce(array_agg(x order by array_position(params.want, x)), '{}') from params, unnest(t.strengths) x
        where x = any(params.want)) as fit,
      (select params.board is not null and params.board = any(t.boards) from params) as board_ok,
      (select params.area_n is not null and public.normalize_place_name(t.area) = params.area_n from params) as near,
      public.profile_completeness(t.tp_row) as completeness,
      case when t.show_retention then public.retention_stats(t.user_id) end as retention,
      (select params.subj is null or 'all_subjects' = any(t.subj_keys) or params.subj = any(t.subj_keys) from params) as subject_ok,
      (select params.band is null or cardinality(t.classes) = 0 or params.band = any(t.classes) from params) as class_ok,
      (_budget_max is null or t.fee_from is null or t.fee_from <= _budget_max)
        and (_budget_min is null or t.fee_to is null or t.fee_to >= _budget_min) as budget_ok,
      (_mode is null or cardinality(t.modes) = 0
        or (_mode = 'home' and 'student_home' = any(t.modes))
        or (_mode = 'centre' and (t.modes && array['tutor_home', 'centre']))
        or (_mode = 'online' and 'online' = any(t.modes))) as mode_ok
    from t
  ),
  ranked as (
    select s.*,
      (greatest(case when s.school_n >= 2 then 1 else 0 end, case when s.society_n >= 2 or s.same_society then 1 else 0 end)) as local_rank,
      cardinality(s.fit) as fit_rank,
      ((not s.subject_ok)::int + (not s.class_ok)::int + (not s.budget_ok)::int) as misses
    from scored s
    where s.mode_ok
  ),
  cards as (
    select r.misses, jsonb_build_object(
      'slug', r.slug, 'name', r.name, 'photo_url', r.photo_url, 'headline', r.headline,
      'subjects', r.subjects, 'classes', r.classes, 'boards', r.boards, 'modes', r.modes,
      'area', r.area, 'fee_from', r.fee_from, 'fee_to', r.fee_to, 'experience_years', r.experience_years,
      'strengths', r.strengths,
      'top_strength', coalesce(r.fit[1], r.strengths[1]),
      'enquiry_phone', r.enquiry_phone,
      'school_count', case when r.school_n >= 2 then r.school_n end,
      'society_count', case when r.society_n >= 2 then r.society_n end,
      'lives_in_society', r.same_society,
      'place_name', (select place_name from params),
      'level_fit', to_jsonb(r.fit),
      'board_match', r.board_ok,
      'near', r.near,
      'completeness', r.completeness,
      'retention', r.retention,
      'missing', to_jsonb(array_remove(array[
        case when not r.subject_ok then 'subject' end,
        case when not r.class_ok then 'class' end,
        case when not r.budget_ok then 'budget' end], null)),
      'match_reason', case
        when r.school_n >= 2 then jsonb_build_object('type', 'school', 'count', r.school_n, 'name', (select place_name from params))
        when r.society_n >= 2 then jsonb_build_object('type', 'society', 'count', r.society_n, 'name', (select place_name from params))
        when r.same_society then jsonb_build_object('type', 'lives_in_society', 'name', (select place_name from params))
        when cardinality(r.fit) > 0 then jsonb_build_object('type', 'level', 'strength', r.fit[1])
        when r.board_ok then jsonb_build_object('type', 'board', 'board', (select board from params))
        when r.near then jsonb_build_object('type', 'near', 'area', r.area)
        else jsonb_build_object('type', 'subject') end
    ) as card,
    row_number() over (order by r.misses, r.local_rank desc, r.fit_rank desc, r.board_ok desc nulls last, r.near desc nulls last,
      r.completeness desc, coalesce((r.retention->>'reenrol_pct')::int, -1) desc,
      coalesce((r.retention->>'avg_stay_months')::int, -1) desc, r.slug) as rn
    from ranked r
    where r.misses <= 1
  )
  select jsonb_build_object(
    'results', coalesce((select jsonb_agg(card order by rn) from (
        select card, rn from cards where misses = 0 order by rn
        offset greatest(coalesce(_offset, 0), 0) limit least(greatest(coalesce(_limit, 20), 1), 50)) x), '[]'::jsonb),
    'total', (select count(*) from cards where misses = 0),
    'alternatives', case when (select count(*) from cards where misses = 0) < 5 then
        coalesce((select jsonb_agg(card order by rn) from (select card, rn from cards where misses = 1 order by rn limit 6) y), '[]'::jsonb)
      else '[]'::jsonb end
  )
$$;
revoke execute on function public.search_tutors(text, text, text, text, int, text, text, int, int, text, int, int) from public;
grant execute on function public.search_tutors(text, text, text, text, int, text, text, int, int, text, int, int) to anon, authenticated;

-------------------------------------------------------------------------------
-- Sitemap: published tutor pages, and the school/society × class × subject pages that have
-- at least one verified local tutor (placeholders excluded).
-------------------------------------------------------------------------------
create or replace function public.sitemap_entries()
returns table (path text, lastmod timestamptz)
language sql stable security definer set search_path = public as $$
  with live as (
    select tp.* from public.tutor_profiles tp where tp.published and public.can_write(tp.user_id)
  ),
  tutors as (select '/t/' || slug as path, updated_at as lastmod from live),
  local as (
    -- places where a live tutor has 2+ consenting students
    select l.user_id, l.updated_at, 'school' as kind, sc.slug as place
    from live l join public.students s on s.user_id = l.user_id and s.active and s.listing_consent
    join public.schools sc on sc.id = s.school_id and not sc.is_placeholder
    group by l.user_id, l.updated_at, sc.slug having count(*) >= 2
    union all
    select l.user_id, l.updated_at, 'society', so.slug
    from live l join public.students s on s.user_id = l.user_id and s.active and s.listing_consent
    join public.societies so on so.id = s.society_id and not so.is_placeholder
    group by l.user_id, l.updated_at, so.slug having count(*) >= 2
  ),
  pages as (
    select distinct '/tutors/' || lc.kind || '/' || lc.place || '/class-' ||
        case g when 0 then 'kg' when 13 then 'college' else g::text end || '/' ||
        replace(public.normalize_subject(subj), '_', '-') as path,
      lc.updated_at as lastmod
    from local lc
    join live l on l.user_id = lc.user_id
    cross join lateral unnest(l.subjects) subj
    cross join lateral generate_series(0, 13) g
    where public.grade_band(g) = any(l.classes) and public.normalize_subject(subj) is not null
      and public.normalize_subject(subj) <> 'all_subjects'
  )
  select path, max(lastmod) from (select * from tutors union all select * from pages) x
  group by path order by path limit 5000
$$;
revoke execute on function public.sitemap_entries() from public;
grant execute on function public.sitemap_entries() to anon, authenticated;

-- Is a school/society page worth indexing? (exists, not a placeholder)
create or replace function public.get_place(_kind text, _slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when _kind = 'school' then
      (select jsonb_build_object('kind', 'school', 'name', name, 'slug', slug, 'area', area, 'city', city, 'board', board, 'is_placeholder', is_placeholder)
       from public.schools where slug = lower(_slug))
    when _kind = 'society' then
      (select jsonb_build_object('kind', 'society', 'name', name, 'slug', slug, 'area', area, 'city', city, 'is_placeholder', is_placeholder)
       from public.societies where slug = lower(_slug))
    end
$$;
revoke execute on function public.get_place(text, text) from public;
grant execute on function public.get_place(text, text) to anon, authenticated;
