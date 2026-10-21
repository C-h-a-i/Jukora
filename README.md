# FeeBook

**Fee tracking and WhatsApp reminders for tuition teachers in India.**

Tuition teachers in India collect fees in cash and UPI, track them in notebooks, and chase parents one WhatsApp message at a time. FeeBook replaces that with a mobile-first web app: see who hasn't paid at a glance, send a polite reminder in one tap, and let parents pay instantly through a UPI link with the exact amount filled in.

Built for two kinds of users: independent home tutors with a handful of students, and small tuition centres that run batches.

## Features

- **Fee dashboard**: expected, collected and pending for any month, with unpaid students sorted by who owes the most months and who is most overdue
- **One-tap WhatsApp reminders**: polite, prefilled messages to parents using `wa.me` links (no paid WhatsApp API)
- **UPI pay links**: each reminder links to a public page that opens the parent's UPI app with the tutor's UPI ID and the amount filled in
- **Older dues carry-forward**: unpaid earlier months are added to reminders automatically, counted only from when a student was added (so untracked history never shows up as fake dues)
- **Receipts**: send a formatted receipt on WhatsApp after marking a payment, including partial payments and balance due
- **"Remind all" flow**: step through every pending parent one after another
- **Value tracking**: shows how much was collected within 7 days of a reminder, so tutors can see what the app earns them
- **Subscriptions**: 7-day free trial, then ₹199/month paid by UPI with manual verification through an admin panel

## How it works

```mermaid
flowchart LR
    T[Tutor's phone] -->|React app| A[FeeBook web app]
    A -->|Supabase client, signed in| DB[(Postgres + Row Level Security)]
    A -->|wa.me link with message| W[WhatsApp]
    W -->|parent taps pay link| P[Public pay page /p/:tutorId]
    P -->|get_pay_info: name + UPI ID only| DB
    P -->|upi:// deep link| U[Parent's UPI app]
```

## Security design

The app holds parents' phone numbers and payment records, so access rules are enforced in the database rather than only in the UI:

- **Row Level Security on every table**: each tutor can only read and write their own students, batches, payments and reminders, and rows can only reference that tutor's own students and batches.
- **Read-only after the plan ends**: a `can_write()` check inside the insert/update/delete policies means an expired account truly can't edit data, even by calling the API directly.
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
| Tooling | Vite, ESLint, Prettier; built with Lovable and Claude |

## Project structure

```
src/
  lib/fees.ts          fee status, overdue days, older dues, reminder value math
  lib/subscription.ts  trial / pending / active / expired access rules
  lib/format.ts        rupee formatting, WhatsApp and UPI link builders
  routes/              pages (landing, auth, dashboard, students, remind, pay page, admin)
  components/          shared UI and fee actions
  test/rules.test.ts   tests for the business rules above
drizzle/migrations/    database schema, RLS policies and SQL functions
```

Business rules live in `src/lib` and are kept out of the UI so they can be unit tested.

## Running locally

```sh
git clone https://github.com/C-h-a-i/feebook-tutor.git
cd feebook-tutor
npm install
npm run dev     # start the dev server
npm test        # run the tests
```

You'll need a Supabase project with the migrations in `drizzle/migrations/` applied, and its URL and publishable key in `.env`.

## Roadmap

Next features will be decided by feedback from tutors using it. Current ideas:

- Messages in Kannada and Hindi
- Monthly report export (PDF / Excel)
- Automatic UPI Autopay subscriptions once there are enough paying users

## About

Built by Chaitanya Assudani, first-year B.Tech CSE student at PES University, Bengaluru, as a real product for local tuition teachers.
