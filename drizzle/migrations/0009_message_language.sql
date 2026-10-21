-- 0009: language for messages parents receive (reminders, receipts, pay page).
-- Tutors pick a default; each student can override it (null = use the tutor's default).
alter table public.profiles add column if not exists message_language text not null default 'en'
  check (message_language in ('en', 'kn', 'hi'));
alter table public.students add column if not exists message_language text
  check (message_language is null or message_language in ('en', 'kn', 'hi'));
