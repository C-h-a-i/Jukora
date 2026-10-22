-- 0027: Free mode with a billing switch.
--
-- FeeBook is free while we onboard tutors. One switch (app_settings.billing_enabled) turns the
-- ₹199/month plan back on. While it is off:
--   * can_write() is true for every signed-in tutor, so nobody is read-only, and every published
--     tutor shows in search, on their page, in leads and in reviews (all of those use can_write).
--   * The app hides prices, trials, the paywall and the pay page (it reads billing_status()).
-- Turning it on (set_billing(true, N), from the Admin page) gives every tutor who hasn't paid a fresh
-- N-day trial, so nobody is locked out the moment billing starts.
--
-- Schema only: with no settings row, billing counts as OFF. set_billing() creates the row.

create table if not exists public.app_settings (
  id boolean primary key default true check (id),   -- at most one row
  billing_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant all on public.app_settings to service_role;
-- No policies: read it through billing_status(), change it through set_billing().

create or replace function public.billing_enabled()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select billing_enabled from public.app_settings where id), false)
$$;

-- Public: the app and the marketing pages use this to decide whether to show prices.
create or replace function public.billing_status()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'enabled', public.billing_enabled(),
    'changed_at', (select updated_at from public.app_settings where id)
  )
$$;

-- Same rules as before when billing is on; everyone can write when it is off.
create or replace function public.can_write(_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select _uid is not null and (
    not public.billing_enabled()
    or exists (
      select 1 from public.subscriptions s where s.user_id = _uid and (
        (s.status = 'trial' and s.trial_ends_at > now())
        or (s.status = 'pending' and s.pending_until > now())
        or (s.paid_until is not null and s.paid_until > now())
      )
    )
  )
$$;

-- Admin only. Turning billing on gives everyone without a current paid month (or a payment being
-- checked) a trial of at least _trial_days from now. Turning it off changes nothing else.
create or replace function public.set_billing(_enabled boolean, _trial_days integer default 30)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  was boolean := public.billing_enabled();
  n integer := 0;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'admin only' using errcode = '42501';
  end if;
  if _trial_days is null or _trial_days < 0 or _trial_days > 365 then
    raise exception 'trial days must be between 0 and 365' using errcode = '22023';
  end if;

  insert into public.app_settings (id, billing_enabled, updated_at, updated_by)
  values (true, _enabled, now(), auth.uid())
  on conflict (id) do update set billing_enabled = excluded.billing_enabled, updated_at = now(), updated_by = auth.uid();

  if _enabled and not was then
    update public.subscriptions s
       set status = 'trial',
           trial_ends_at = greatest(s.trial_ends_at, now() + make_interval(days => _trial_days)),
           notice = null,
           updated_at = now()
     where not (s.paid_until is not null and s.paid_until > now())
       and not (s.status = 'pending' and s.pending_until is not null and s.pending_until > now());
    get diagnostics n = row_count;
  end if;

  return jsonb_build_object('enabled', _enabled, 'trials_started', n);
end $$;

revoke execute on function public.billing_enabled() from public;
revoke execute on function public.billing_status() from public;
revoke execute on function public.set_billing(boolean, integer) from public, anon;
grant execute on function public.billing_enabled() to anon, authenticated, service_role;
grant execute on function public.billing_status() to anon, authenticated, service_role;
grant execute on function public.set_billing(boolean, integer) to authenticated, service_role;
-- can_write keeps its grants from 0013/0015 (authenticated and service_role only).
