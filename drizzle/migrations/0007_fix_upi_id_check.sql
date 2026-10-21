-- 0007: fix the UPI ID check. Postgres regex repeat counts max out at 255, so the old
-- {2,256} made every UPI ID save fail with "invalid repetition count(s)".
alter table public.profiles drop constraint if exists profiles_upi_id_check;
alter table public.profiles add constraint profiles_upi_id_check
  check (upi_id is null or upi_id ~ '^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9.-]{1,63}$');
