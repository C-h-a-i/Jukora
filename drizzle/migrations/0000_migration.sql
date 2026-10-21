
create type public.app_role as enum ('admin', 'user');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  user_type text check (user_type in ('tutor','centre')),
  batches_enabled boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles read" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create table public.subscriptions (
  user_id uuid primary key,
  status text not null default 'trial' check (status in ('trial','pending','active','expired')),
  trial_ends_at timestamptz not null default (now() + interval '7 days'),
  paid_until timestamptz,
  pending_until timestamptz,
  notice text,
  updated_at timestamptz not null default now()
);
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "own sub read" on public.subscriptions for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

create table public.subscription_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  user_name text,
  user_email text,
  amount integer not null default 199,
  utr text not null,
  screenshot_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
grant select on public.subscription_payments to authenticated;
grant all on public.subscription_payments to service_role;
alter table public.subscription_payments enable row level security;
create policy "own or admin read payments" on public.subscription_payments for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

create or replace function public.can_write(_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.subscriptions s where s.user_id = _uid and (
      (s.status = 'trial' and s.trial_ends_at > now())
      or (s.status = 'pending' and s.pending_until > now())
      or (s.paid_until is not null and s.paid_until > now())
    )
  )
$$;

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null,
  created_at timestamptz not null default now()
);
create table public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null,
  parent_name text not null default '',
  parent_phone text not null check (parent_phone ~ '^[6-9][0-9]{9}$'),
  subjects text[] not null default '{}',
  batch_id uuid references public.batches(id) on delete set null,
  monthly_fee integer not null check (monthly_fee >= 0),
  due_day integer not null default 5 check (due_day between 1 and 28),
  joining_date date not null default current_date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  month date not null,
  amount integer not null check (amount > 0),
  paid_on date not null default current_date,
  mode text not null check (mode in ('cash','upi','other')),
  created_at timestamptz not null default now()
);
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  student_id uuid not null references public.students(id) on delete cascade,
  month date not null,
  sent_at timestamptz not null default now()
);
create index on public.students(user_id);
create index on public.payments(user_id, month);
create index on public.reminders(user_id, month);

do $$
declare t text;
begin
  foreach t in array array['batches','students','payments','reminders'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own read" on public.%I for select to authenticated using (auth.uid() = user_id)', t);
    execute format('create policy "own insert" on public.%I for insert to authenticated with check (auth.uid() = user_id and public.can_write(auth.uid()))', t);
    execute format('create policy "own update" on public.%I for update to authenticated using (auth.uid() = user_id and public.can_write(auth.uid())) with check (auth.uid() = user_id)', t);
    execute format('create policy "own delete" on public.%I for delete to authenticated using (auth.uid() = user_id and public.can_write(auth.uid()))', t);
  end loop;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name) values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''));
  insert into public.subscriptions (user_id, status, trial_ends_at) values (new.id, 'trial', now() + interval '7 days');
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.submit_subscription_payment(_utr text, _screenshot_path text)
returns void language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if length(trim(coalesce(_utr,''))) < 6 then raise exception 'Please enter a valid UTR / transaction ID'; end if;
  select * into p from public.profiles where id = auth.uid();
  insert into public.subscription_payments (user_id, user_name, user_email, utr, screenshot_path)
    values (auth.uid(), p.full_name, p.email, trim(_utr), _screenshot_path);
  update public.subscriptions set status = 'pending', pending_until = now() + interval '48 hours', notice = null, updated_at = now()
    where user_id = auth.uid();
end $$;

create or replace function public.review_subscription_payment(_payment_id uuid, _approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare sp public.subscription_payments;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Forbidden'; end if;
  select * into sp from public.subscription_payments where id = _payment_id and status = 'pending';
  if not found then raise exception 'Payment not found or already reviewed'; end if;
  update public.subscription_payments set status = case when _approve then 'approved' else 'rejected' end, reviewed_at = now() where id = _payment_id;
  if _approve then
    update public.subscriptions set status = 'active', paid_until = now() + interval '30 days', pending_until = null, notice = null, updated_at = now() where user_id = sp.user_id;
  else
    update public.subscriptions set status = 'expired', pending_until = null,
      notice = 'We could not verify your payment. Please contact support.', updated_at = now() where user_id = sp.user_id;
  end if;
end $$;

revoke execute on function public.submit_subscription_payment(text,text) from anon;
revoke execute on function public.review_subscription_payment(uuid,boolean) from anon;
grant execute on function public.submit_subscription_payment(text,text) to authenticated;
grant execute on function public.review_subscription_payment(uuid,boolean) to authenticated;
