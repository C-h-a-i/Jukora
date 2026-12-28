# Jukora

**A tutor marketplace and fee tracker for home tutors and small tuition centres in Bengaluru.** Live at [jukora.in](https://jukora.in).

Parents search for a tutor by area, school, class and subject. Tutors get a free public page and a simple way to track fees. The two halves feed each other: a tutor's page can show proof such as "Students stay 14 months", worked out from their own fee records instead of claims they type in themselves.

## Features

**For parents**
- Ranked tutor search by school or area, class and subject, with a shortlist
- Tutor pages with a stamp on the numbers that come from fee records
- WhatsApp enquiries, and requests when there is no good match yet
- Reviews that only parents of paying students can leave

**For tutors**
- Fee dashboard: expected, collected and pending for any month, with older dues carried forward
- One-tap WhatsApp reminders with UPI pay links that open with the exact amount filled in
- Receipts, a "Remind all" flow and student import from a list
- Shareable posters and QR codes, an enquiry inbox and page view counts

The app runs in English, Kannada and Hindi, and has a dark mode.

## How it works

```mermaid
flowchart LR
    S[Parent looking for a tutor] -->|search and enquire| A[Jukora web app]
    T[Tutor's phone] -->|fees and public page| A
    A -->|Supabase client| DB[(Postgres + Row Level Security)]
    A -->|wa.me link with message| W[WhatsApp]
    W -->|parent taps pay link| P[Public pay page /p/:tutorId]
    P -->|get_pay_info: name + UPI ID only| DB
    P -->|upi:// deep link| U[Parent's UPI app]
```

## Security design

The app holds parents' phone numbers and payment records, so access rules are enforced in the database rather than only in the UI:

- **Row Level Security on every table**: each tutor can only read and write their own students, batches, payments and reminders, and rows can only reference that tutor's own students and batches.
- **Billing is a database switch**: Jukora is free, and paid plans sit behind an admin-only setting. If it is turned on, a `can_write()` check inside the insert/update/delete policies means an expired account can't edit data, even by calling the API directly.
- **Subscriptions can't be self-upgraded**: users have no direct write access to subscription rows. Payments go through `security definer` functions, admin approval is checked with `has_role()`, only one payment can be pending at a time, and there's no free grace period right after a rejected payment.
- **Minimal public surface**: the parent pay page reads only a tutor's display name and UPI ID through a single function. The link carries just the amount and a note, so it can't be edited to send money to someone else.
- **Private storage**: payment screenshots live in a private bucket, readable only by the uploader and the admin.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, TanStack Router + Start, TanStack Query |
| UI | Tailwind CSS, shadcn/ui (Radix), lucide icons |
| Backend | Supabase (Postgres, Auth, Storage, RLS, SQL functions) |
| Testing | Vitest |
| Tooling | Vite, Bun, ESLint, Prettier |
| Hosting | Lovable |

## Project structure

```
src/
  lib/fees.ts          fee status, overdue days, older dues, reminder value math
  lib/subscription.ts  trial / pending / active / expired access rules
  lib/match.ts         tutor ranking for parent searches
  lib/i18n*.ts         English, Kannada and Hindi text
  lib/format.ts        rupee formatting, WhatsApp and UPI link builders
  routes/              pages (landing, tutor search, tutor pages, sign-in, pay page, dashboard)
  components/          shared UI and fee actions
  test/                80 tests for fees, plan access, search, import and routing
drizzle/migrations/    database schema, RLS policies and SQL functions
drizzle/seed/          Bengaluru areas and schools
```

Business rules live in `src/lib` and are kept out of the UI so they can be unit tested.

## Running locally

You'll need [Bun](https://bun.sh).

```sh
git clone https://github.com/C-h-a-i/Jukora.git
cd Jukora
bun install
bun run dev     # start the dev server
bun run test    # run the tests
```

To use your own database, create a Supabase project, apply the migrations in `drizzle/migrations/`, and put its URL and publishable key in `.env`.

## How it was built

I came up with Jukora, chose what to build and directed the design. Most of the code was written with AI tools, Lovable and Claude, and the commit history shows which commits came from where.

The idea comes from my own coaching centre, which put its top scorers in a small class and ignored everyone else. Jukora matches students with tutors who teach at their level.

## About

Made by Chaitanya Assudani, first-year B.Tech CSE student at PES University, Bengaluru.
