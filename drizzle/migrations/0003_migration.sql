-- 0003: security fixes for subscription payments + tutor UPI pay links

-------------------------------------------------------------------------------
-- 1. Subscription payments: stop the "fake proof forever" loop
--    Before: every submit gave 48h of full access, so a user could upload any
--    image every 2 days and never pay. Now: one pending payment at a time, no
--    grace period for 30 days after a rejection, trial days and paid days kept.
-------------------------------------------------------------------------------

create or replace function public.submit_subscription_payment(_utr text, _screenshot_path text)
returns void language plpgsql security definer set search_path = public as $$
declare
  p public.profiles;
  s public.subscriptions;
  recently_rejected boolean;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if length(trim(coalesce(_screenshot_path, ''))) = 0 or split_part(_screenshot_path, '/', 1) <> auth.uid()::text then
    raise exception 'Please upload your payment screenshot';
  end if;
  if exists (select 1 from public.subscription_payments where user_id = auth.uid() and status = 'pending') then
    raise exception 'You already have a payment being verified. Please wait for it to be approved.';
  end if;

  select * into p from public.profiles where id = auth.uid();
  select * into s from public.subscriptions where user_id = auth.uid();
  recently_rejected := exists (
    select 1 from public.subscription_payments
    where user_id = auth.uid() and status = 'rejected' and reviewed_at > now() - interval '30 days'
  );

  insert into public.subscription_payments (user_id, user_name, user_email, utr, screenshot_path)
    values (auth.uid(), p.full_name, p.email, coalesce(trim(_utr), ''), _screenshot_path);

  if s.paid_until is not null and s.paid_until > now() then
    -- Early renewal by an active user: keep them active, just record the payment.
    update public.subscriptions
      set notice = null, updated_at = now()
      where user_id = auth.uid();
  elsif recently_rejected then
    -- No free grace period right after a rejected payment; access starts on approval.
    -- (Any free-trial days still left are kept.)
    update public.subscriptions
      set status = case when status = 'trial' and trial_ends_at > now() then 'trial' else 'expired' end,
          pending_until = null,
          notice = 'Payment received. You will get access as soon as it is verified.',
          updated_at = now()
      where user_id = auth.uid();
  else
    -- 48 hours of access while verifying, but never less than the trial days still left.
    update public.subscriptions
      set status = 'pending',
          pending_until = greatest(now() + interval '48 hours', case when status = 'trial' then trial_ends_at else now() end),
          notice = null, updated_at = now()
      where user_id = auth.uid();
  end if;
end $$;

create or replace function public.review_subscription_payment(_payment_id uuid, _approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare sp public.subscription_payments;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Forbidden'; end if;
  select * into sp from public.subscription_payments where id = _payment_id and status = 'pending' for update;
  if not found then raise exception 'Payment not found or already reviewed'; end if;
  update public.subscription_payments
    set status = case when _approve then 'approved' else 'rejected' end, reviewed_at = now()
    where id = _payment_id;
  if _approve then
    -- Add 30 days on top of any time still left, so early renewals don't lose days.
    update public.subscriptions
      set status = 'active',
          paid_until = greatest(coalesce(paid_until, now()), now()) + interval '30 days',
          pending_until = null, notice = null, updated_at = now()
      where user_id = sp.user_id;
  else
    update public.subscriptions
      set status = case when paid_until is not null and paid_until > now() then 'active' else 'expired' end,
          pending_until = null,
          notice = 'We could not verify your payment. Please contact support.',
          updated_at = now()
      where user_id = sp.user_id;
  end if;
end $$;

revoke execute on function public.submit_subscription_payment(text, text) from public, anon;
revoke execute on function public.review_subscription_payment(uuid, boolean) from public, anon;
grant execute on function public.submit_subscription_payment(text, text) to authenticated;
grant execute on function public.review_subscription_payment(uuid, boolean) to authenticated;

-------------------------------------------------------------------------------
-- 2. Rows may only point at the user's own students / batches
--    Before: a user could attach payments or reminders to another tutor's
--    student id, or a student to another tutor's batch.
-------------------------------------------------------------------------------

drop policy if exists "own insert" on public.payments;
drop policy if exists "own update" on public.payments;
create policy "own insert" on public.payments for insert to authenticated
  with check (auth.uid() = user_id and public.can_write(auth.uid())
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));
create policy "own update" on public.payments for update to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()))
  with check (auth.uid() = user_id
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));

drop policy if exists "own insert" on public.reminders;
drop policy if exists "own update" on public.reminders;
create policy "own insert" on public.reminders for insert to authenticated
  with check (auth.uid() = user_id and public.can_write(auth.uid())
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));
create policy "own update" on public.reminders for update to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()))
  with check (auth.uid() = user_id
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));

drop policy if exists "own insert" on public.students;
drop policy if exists "own update" on public.students;
create policy "own insert" on public.students for insert to authenticated
  with check (auth.uid() = user_id and public.can_write(auth.uid())
    and (batch_id is null or exists (select 1 from public.batches b where b.id = batch_id and b.user_id = auth.uid())));
create policy "own update" on public.students for update to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()))
  with check (auth.uid() = user_id
    and (batch_id is null or exists (select 1 from public.batches b where b.id = batch_id and b.user_id = auth.uid())));

-------------------------------------------------------------------------------
-- 3. Tutor's own UPI ID, used for "Pay now" links in reminders
-------------------------------------------------------------------------------

alter table public.profiles add column if not exists upi_id text
  check (upi_id is null or upi_id ~ '^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$');

-- The public pay page only ever learns a tutor's display name and UPI ID, nothing else.
create or replace function public.get_pay_info(_tutor uuid)
returns table (name text, upi_id text)
language sql stable security definer set search_path = public as $$
  select full_name, upi_id from public.profiles where id = _tutor and upi_id is not null
$$;
revoke execute on function public.get_pay_info(uuid) from public;
grant execute on function public.get_pay_info(uuid) to anon, authenticated;
