-- 0005: fee history, so raising a student's fee doesn't change what past months were owed.
-- Each row says "from this month on, this student's fee is X". With no rows, students.monthly_fee applies to every month.

create table if not exists public.fee_changes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  from_month date not null check (extract(day from from_month) = 1),
  monthly_fee integer not null check (monthly_fee >= 0),
  created_at timestamptz not null default now(),
  unique (student_id, from_month)
);
create index if not exists fee_changes_user_idx on public.fee_changes(user_id);

grant select, insert, update, delete on public.fee_changes to authenticated;
grant all on public.fee_changes to service_role;
alter table public.fee_changes enable row level security;

drop policy if exists "own read" on public.fee_changes;
drop policy if exists "own insert" on public.fee_changes;
drop policy if exists "own update" on public.fee_changes;
drop policy if exists "own delete" on public.fee_changes;

create policy "own read" on public.fee_changes for select to authenticated
  using (auth.uid() = user_id);
create policy "own insert" on public.fee_changes for insert to authenticated
  with check (auth.uid() = user_id and public.can_write(auth.uid())
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));
create policy "own update" on public.fee_changes for update to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()))
  with check (auth.uid() = user_id
    and exists (select 1 from public.students s where s.id = student_id and s.user_id = auth.uid()));
create policy "own delete" on public.fee_changes for delete to authenticated
  using (auth.uid() = user_id and public.can_write(auth.uid()));
