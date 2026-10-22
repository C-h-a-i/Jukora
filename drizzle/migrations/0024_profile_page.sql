-- 0018: profile page redesign: link-preview image, verified school/society names from the shared
-- lists. Safe to run more than once.

-- Link-preview image (1200×630 PNG), drawn in the tutor's browser when they save a published page
-- and stored in their own photo folder. Same "own bucket" rule as photo_url.
alter table public.tutor_profiles add column if not exists og_image_url text;
alter table public.tutor_profiles drop constraint if exists tutor_profiles_og_image_own_bucket;
alter table public.tutor_profiles add constraint tutor_profiles_og_image_own_bucket
  check (og_image_url is null or og_image_url ~ '^https://bgnxrbrlhmwxwaqtcerg\.supabase\.co/storage/v1/object/public/profile-photos/[A-Za-z0-9-]+/[A-Za-z0-9._-]+$');

-- Public page data. Changes from 0013:
--  * og_image_url
--  * schools/societies: students linked to the shared list are grouped by that place (its proper
--    name is shown); free-text names are grouped as before. Placeholder places are never shown.
create or replace function public.get_public_profile(_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'slug', tp.slug,
    'name', coalesce(nullif(p.full_name, ''), 'Tutor'),
    'photo_url', tp.photo_url,
    'og_image_url', tp.og_image_url,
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
    'society', coalesce((select so.name from public.societies so where so.id = tp.society_id and not so.is_placeholder), tp.society),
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
          select min(coalesce(sc.name, trim(s.school))) as label, count(*) as n
          from public.students s
          left join public.schools sc on sc.id = s.school_id
          where s.user_id = tp.user_id and s.active and s.listing_consent
            and (sc.id is not null or coalesce(trim(s.school), '') <> '')
            and not coalesce(sc.is_placeholder, false)
          group by coalesce(sc.id::text, public.normalize_place_name(s.school))
          having count(*) >= 2
          limit 8
        ) x), '[]'::jsonb) else '[]'::jsonb end,
    'societies', case when tp.show_societies then coalesce((
        select jsonb_agg(x.label order by x.n desc, x.label) from (
          select min(coalesce(so.name, trim(s.society))) as label, count(*) as n
          from public.students s
          left join public.societies so on so.id = s.society_id
          where s.user_id = tp.user_id and s.active and s.listing_consent
            and (so.id is not null or coalesce(trim(s.society), '') <> '')
            and not coalesce(so.is_placeholder, false)
          group by coalesce(so.id::text, public.normalize_place_name(s.society))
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
