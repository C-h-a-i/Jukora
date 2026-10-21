-- 0020: verified reviews. Only parents of a tutor's paying students can review, through a one-time
-- private link the tutor sends on WhatsApp. Safe to run more than once.
--
-- Rules:
--  * Invite: the student must have a fee payment in FeeBook in the last 6 months; at most one invite
--    per student every 6 months. The link is valid for 30 days. Only a SHA-256 hash of the token is stored.
--  * The parent can edit or delete their review for 30 days after posting. The tutor can reply, not delete.
--  * Reviews with phone numbers or links are held for the admin. 3 reports also hold a review.
--  * Public pages show reviews only once there are at least 2, as "N reviews from M invited".

create table if not exists public.review_invites (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  token_hash text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists review_invites_student_idx on public.review_invites (student_id, created_at desc);
create index if not exists review_invites_tutor_idx on public.review_invites (tutor_id);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  invite_id uuid not null unique references public.review_invites(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  tags text[] not null default '{}' check (tags <@ array['clear_explanations', 'patient', 'improved_marks', 'regular_tests', 'good_communication', 'punctual', 'exam_ready']::text[]),
  body text not null default '' check (length(body) <= 1000),
  status text not null default 'published' check (status in ('published', 'held', 'removed')),
  hold_reason text,
  report_count int not null default 0,
  tutor_reply text check (tutor_reply is null or length(tutor_reply) <= 600),
  reply_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reviews_tutor_idx on public.reviews (tutor_id, created_at desc);

create table if not exists public.review_reports (
  review_id uuid not null references public.reviews(id) on delete cascade,
  reporter_hash text not null,
  reason text not null default '' check (length(reason) <= 300),
  created_at timestamptz not null default now(),
  primary key (review_id, reporter_hash)
);
create index if not exists review_reports_reporter_idx on public.review_reports (reporter_hash, created_at desc);

alter table public.review_invites enable row level security;
alter table public.reviews enable row level security;
alter table public.review_reports enable row level security;
revoke all on public.review_invites, public.reviews, public.review_reports from anon, authenticated;
grant select on public.review_invites, public.reviews, public.review_reports to authenticated;
grant all on public.review_invites, public.reviews, public.review_reports to service_role;
drop policy if exists "tutor reads own invites" on public.review_invites;
drop policy if exists "tutor reads own reviews" on public.reviews;
drop policy if exists "admin reads reports" on public.review_reports;
create policy "tutor reads own invites" on public.review_invites for select to authenticated
  using (tutor_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "tutor reads own reviews" on public.reviews for select to authenticated
  using (tutor_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "admin reads reports" on public.review_reports for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create or replace function public.review_token_hash(_token text)
returns text language sql immutable set search_path = public as $$
  select encode(sha256(convert_to(coalesce(_token, ''), 'UTF8')), 'hex')
$$;

-- Phone numbers (8+ digits, allowing spaces/dashes) or links → hold for the admin.
create or replace function public.review_needs_hold(_body text)
returns text language sql immutable set search_path = public as $$
  select case
    when _body ~ '\d[\d\s().-]{6,}\d' and length(regexp_replace(_body, '\D', '', 'g')) >= 8 then 'phone'
    when _body ~* '(https?://|www\.|[a-z0-9-]+\.(com|in|net|org|co|io|me|info|xyz)\M|wa\.me|t\.me|@[a-z0-9_]{3,})' then 'link'
  end
$$;

-------------------------------------------------------------------------------
-- Tutor: create an invite for a paying student. Returns the token (shown once, never stored).
-------------------------------------------------------------------------------
create or replace function public.create_review_invite(_student_id uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  tok text;
  last_at timestamptz;
begin
  if me is null or not public.can_write(me) then return jsonb_build_object('ok', false, 'error', 'plan'); end if;
  if not exists (select 1 from public.students where id = _student_id and user_id = me) then
    return jsonb_build_object('ok', false, 'error', 'student');
  end if;
  if not exists (select 1 from public.payments where student_id = _student_id and user_id = me and paid_on > current_date - 183) then
    return jsonb_build_object('ok', false, 'error', 'not_paying');
  end if;
  select max(created_at) into last_at from public.review_invites where student_id = _student_id;
  if last_at is not null and last_at > now() - interval '6 months' then
    return jsonb_build_object('ok', false, 'error', 'too_soon', 'next_at', last_at + interval '6 months');
  end if;
  tok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.review_invites (tutor_id, student_id, token_hash) values (me, _student_id, public.review_token_hash(tok));
  return jsonb_build_object('ok', true, 'token', tok);
end $$;
revoke execute on function public.create_review_invite(uuid) from public, anon;
grant execute on function public.create_review_invite(uuid) to authenticated;

-------------------------------------------------------------------------------
-- Parent (no sign-in): open the link, post, edit, delete.
-------------------------------------------------------------------------------
create or replace function public.get_review_invite(_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'tutor_name', coalesce(nullif(p.full_name, ''), 'Tutor'),
    'tutor_slug', case when tp.published then tp.slug end,
    'can_write', r.id is null and i.created_at > now() - interval '30 days',
    'can_edit', r.id is not null and r.created_at > now() - interval '30 days' and r.status <> 'removed',
    'review', case when r.id is not null then jsonb_build_object(
      'rating', r.rating, 'tags', r.tags, 'body', r.body, 'status', r.status, 'created_at', r.created_at,
      'edit_until', r.created_at + interval '30 days', 'tutor_reply', r.tutor_reply) end
  )
  from public.review_invites i
  join public.profiles p on p.id = i.tutor_id
  left join public.tutor_profiles tp on tp.user_id = i.tutor_id
  left join public.reviews r on r.invite_id = i.id
  where i.token_hash = public.review_token_hash(_token)
$$;

create or replace function public.submit_review(_token text, _rating int, _tags text[], _body text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  inv public.review_invites;
  rev public.reviews;
  v_body text := left(trim(coalesce(_body, '')), 1000);
  hold text := public.review_needs_hold(left(trim(coalesce(_body, '')), 1000));
  v_tags text[] := coalesce((select array_agg(distinct x) from unnest(coalesce(_tags, '{}')) x
                  where x = any(array['clear_explanations', 'patient', 'improved_marks', 'regular_tests', 'good_communication', 'punctual', 'exam_ready'])), '{}');
begin
  select * into inv from public.review_invites where token_hash = public.review_token_hash(_token);
  if inv.id is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  if _rating is null or _rating not between 1 and 5 then return jsonb_build_object('ok', false, 'error', 'rating'); end if;
  select * into rev from public.reviews where invite_id = inv.id;
  if rev.id is null then
    if inv.created_at < now() - interval '30 days' then return jsonb_build_object('ok', false, 'error', 'expired'); end if;
    insert into public.reviews (tutor_id, invite_id, rating, tags, body, status, hold_reason)
    values (inv.tutor_id, inv.id, _rating, v_tags, v_body, case when hold is null then 'published' else 'held' end, hold);
  else
    if rev.created_at < now() - interval '30 days' or rev.status = 'removed' then
      return jsonb_build_object('ok', false, 'error', 'locked');
    end if;
    update public.reviews set rating = _rating, tags = v_tags, body = v_body, updated_at = now(),
      status = case when hold is not null then 'held' when rev.hold_reason in ('phone', 'link') then 'published' else rev.status end,
      hold_reason = case when hold is not null then hold when rev.hold_reason in ('phone', 'link') then null else rev.hold_reason end
    where id = rev.id;
  end if;
  return jsonb_build_object('ok', true, 'held', hold is not null);
end $$;

create or replace function public.delete_my_review(_token text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare n int;
begin
  delete from public.reviews r using public.review_invites i
  where r.invite_id = i.id and i.token_hash = public.review_token_hash(_token) and r.created_at > now() - interval '30 days';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0);
end $$;

revoke execute on function public.get_review_invite(text) from public;
revoke execute on function public.submit_review(text, int, text[], text) from public;
revoke execute on function public.delete_my_review(text) from public;
grant execute on function public.get_review_invite(text) to anon, authenticated;
grant execute on function public.submit_review(text, int, text[], text) to anon, authenticated;
grant execute on function public.delete_my_review(text) to anon, authenticated;

-------------------------------------------------------------------------------
-- Tutor replies (can't delete or edit the parent's review).
-------------------------------------------------------------------------------
create or replace function public.reply_to_review(_review_id uuid, _reply text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare n int;
begin
  if not public.can_write(auth.uid()) then return jsonb_build_object('ok', false, 'error', 'plan'); end if;
  update public.reviews set tutor_reply = nullif(left(trim(coalesce(_reply, '')), 600), ''), reply_at = now()
  where id = _review_id and tutor_id = auth.uid();
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n > 0);
end $$;
revoke execute on function public.reply_to_review(uuid, text) from public, anon;
grant execute on function public.reply_to_review(uuid, text) to authenticated;

-------------------------------------------------------------------------------
-- Anyone can report a review (once per review per browser, max 10 reports a day per browser).
-- The browser's random ID is hashed; 3 reports hold the review for the admin.
-------------------------------------------------------------------------------
create or replace function public.report_review(_review_id uuid, _reporter text, _reason text default '')
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare h text;
begin
  if _reporter is null or _reporter !~ '^[A-Za-z0-9-]{16,64}$' then return jsonb_build_object('ok', false, 'error', 'reporter'); end if;
  h := encode(sha256(convert_to('report|' || _reporter, 'UTF8')), 'hex');
  if (select count(*) from public.review_reports where reporter_hash = h and created_at > now() - interval '1 day') >= 10 then
    return jsonb_build_object('ok', false, 'error', 'rate');
  end if;
  if not exists (select 1 from public.reviews where id = _review_id and status = 'published') then
    return jsonb_build_object('ok', false, 'error', 'review');
  end if;
  insert into public.review_reports (review_id, reporter_hash, reason) values (_review_id, h, left(coalesce(_reason, ''), 300))
  on conflict do nothing;
  if found then
    update public.reviews set report_count = report_count + 1,
      status = case when report_count + 1 >= 3 then 'held' else status end,
      hold_reason = case when report_count + 1 >= 3 then 'reports' else hold_reason end
    where id = _review_id;
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.report_review(uuid, text, text) from public;
grant execute on function public.report_review(uuid, text, text) to anon, authenticated;

-------------------------------------------------------------------------------
-- Admin moderation.
-------------------------------------------------------------------------------
create or replace function public.moderate_review(_review_id uuid, _action text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'admin only' using errcode = '42501'; end if;
  if _action not in ('publish', 'remove') then return jsonb_build_object('ok', false); end if;
  update public.reviews set status = case _action when 'publish' then 'published' else 'removed' end,
    hold_reason = case _action when 'publish' then null else hold_reason end,
    report_count = case _action when 'publish' then 0 else report_count end
  where id = _review_id;
  if _action = 'publish' then delete from public.review_reports where review_id = _review_id; end if;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.moderate_review(uuid, text) from public, anon;
grant execute on function public.moderate_review(uuid, text) to authenticated;

create or replace function public.review_queue()
returns table (id uuid, tutor_name text, tutor_slug text, rating smallint, tags text[], body text, status text,
  hold_reason text, report_count int, reasons text[], created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'admin only' using errcode = '42501'; end if;
  return query
  select r.id, coalesce(nullif(p.full_name, ''), 'Tutor'), tp.slug, r.rating, r.tags, r.body, r.status, r.hold_reason, r.report_count,
    coalesce((select array_agg(rr.reason) from public.review_reports rr where rr.review_id = r.id and rr.reason <> ''), '{}'), r.created_at
  from public.reviews r
  join public.profiles p on p.id = r.tutor_id
  left join public.tutor_profiles tp on tp.user_id = r.tutor_id
  where r.status = 'held' or (r.status = 'published' and r.report_count > 0)
  order by r.created_at
  limit 200;
end $$;
revoke execute on function public.review_queue() from public, anon;
grant execute on function public.review_queue() to authenticated;

-------------------------------------------------------------------------------
-- Public reviews for a tutor page. Reviews are listed only once there are 2+ published.
-------------------------------------------------------------------------------
create or replace function public.get_public_reviews(_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  with tp as (
    select user_id from public.tutor_profiles where slug = lower(_slug) and published and public.can_write(user_id)
  ),
  pub as (
    select r.* from public.reviews r join tp on tp.user_id = r.tutor_id where r.status = 'published'
  )
  select case when (select user_id from tp) is null then null else jsonb_build_object(
    'count', (select count(*) from pub),
    'invited', (select count(*) from public.review_invites i join tp on tp.user_id = i.tutor_id),
    'average', case when (select count(*) from pub) >= 2 then (select round(avg(rating)::numeric, 1) from pub) end,
    'tag_counts', case when (select count(*) from pub) >= 2 then coalesce((select jsonb_object_agg(tag, n) from (
        select tag, count(*) as n from pub, unnest(pub.tags) tag group by tag) x), '{}'::jsonb) end,
    'reviews', case when (select count(*) from pub) >= 2 then coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'rating', rating, 'tags', tags, 'body', body, 'created_at', created_at,
        'tutor_reply', tutor_reply) order by created_at desc) from (select * from pub order by created_at desc limit 50) x), '[]'::jsonb)
      else '[]'::jsonb end
  ) end
$$;
revoke execute on function public.get_public_reviews(text) from public;
grant execute on function public.get_public_reviews(text) to anon, authenticated;
