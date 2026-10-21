# FeeBook changes: the parent marketplace build

This file explains, in plain language, what changed in this round of work, why, and what's
still left to do. It's written so you can follow it even if you're new to the codebase.

## How to apply the database changes

Each phase that touches the database adds one new file in `drizzle/migrations/`. Database
changes only take effect when they're run against the live database, so after pulling this
work, ask Lovable to apply each new migration **in order**, exactly as written. Every new
migration in this round is written to be **safe to run more than once**.

Locally, all migrations are tested together on a fresh Postgres 16 database (see "Testing").

---

## Phase 0: Fixes

These are fixes to problems found while reviewing the app, done before building anything new.

**1. Old payments could disappear (the 1,000-row cap).**
The database sends at most 1,000 rows per request. A tutor with a few years of history has
more payments than that, and the extra ones were silently dropped, which would make paid
months look unpaid (fake dues). `src/lib/paging.ts` now keeps asking for the next 1,000 rows
until it has everything. It's used for students, payments, reminders and fee changes, and is
covered by tests (`src/test/paging.test.ts`).

**2. Internal helpers were callable by anyone.**
`has_role` (is this person an admin?) and `can_write` (is their plan active?) could be called by
strangers. They're now only callable by signed-in users and the server.

**3. Tutors whose plan ended were still public.**
A tutor's public page now only shows if they've published it **and** their plan is active.
Expired tutors also can't edit their page until they renew. (Their *parent pay links* keep
working, see judgment calls below.)

**4. Parent consent.**
Every new student now needs a record of how the parent agreed to FeeBook keeping their details
(in person, in writing, or on WhatsApp). The database refuses new students without it, and it
stamps the date itself, so it can't be backdated. Bulk import asks the tutor to confirm consent
for the whole list. Older students without consent show a reminder on Home and a "Needs consent"
filter on the Students screen.

A second, separate yes/no, **listing consent**, records whether the parent agrees to the child
being counted (never named) in the public school/society badges and retention numbers. Only
those students are counted.

**5. Permanent delete.**
Tutors can permanently delete a student (fees and reminders too), even after their plan ends.
The privacy policy explains this. To stop "delete everyone who left" from inflating retention,
the database keeps an anonymous list of the months that student paid for: no name, phone, or
anything else.

**6. Profile photos.**
- Replacing or removing a photo now deletes the old file.
- A photo URL must point to FeeBook's own photo storage. The database checks this, and so does
  the app, so a profile can't load images from other websites.
- Photos are stored in a folder named by a random key, not the tutor's account ID, so the
  public URL doesn't reveal it. Tutors can't change their key.

**7. Real "page not found".**
Unknown, unpublished or expired tutor pages now return a true 404 status (before, they returned
"200 OK" with a not-found message, which search engines treat as a real page). Tutor pages also
declare their canonical address (`https://getfeebook.in/t/...`).

**8. Publishing rules enforced by the database.**
A page can only be published with a link, subjects, classes, an area and a valid WhatsApp
number. This was only checked in the app before; now the database enforces it too.

**9. Small-tutor privacy.**
The public "N students on FeeBook" count is only shown at 3 or more, and the database itself
returns nothing below that.

**10. Payment email.**
The "new payment" email to the admin is now only sent for the tutor's own pending payment with
that exact screenshot, and only once. The database marks it as emailed in the same step, so
repeated calls can't flood the inbox.

Migration: `0013_phase0_fixes.sql`.

---

## Phase 1: Parent-first homepage

**What changed for parents.** `getfeebook.in` now opens on **"Find the perfect tutor for your
child"**. Parents answer a few taps (no account):

1. **School or apartment/society**: search box with suggestions; if theirs isn't listed they can
   use what they typed, or skip.
2. **Class**: KG, 1–12 or college.
3. **Subject**: common subjects as buttons, or type another.
4. **How the child is doing**: finding it hard / doing okay / doing very well.
5. **Optional**: monthly budget and where classes should happen, then **Show tutors**.

Every answer goes into the web address (`/find?school=…&grade=10&subject=maths…`), so results can
be shared, bookmarked and reloaded. The old tutor-focused homepage moved to **`/for-tutors`**, and
the homepage links to it with "Are you a tutor? Get more students".

**Shared school and society lists.** New `schools` and `societies` tables hold one entry per real
place, with **aliases** ("DPS South", "Delhi Public School, Bangalore South"). Names are
normalised (lower-case, punctuation removed) and a unique index stops duplicates. Search goes
through `find_schools` / `find_societies` (exact, then starts-with, then contains). Anyone can
read; only admins can add or edit. Each list starts with **10 obvious placeholders** ("Example
School 1 (placeholder)") so the flow works before real data is added. They're tagged "sample" in
search, and Phase 2 keeps them out of search engines.

**Students** can now be linked to a listed school and society (the old free-text fields stay as a
fallback for places not in the list), and have a **class** (`grade`: 0 = KG, 1–12, 13 = college)
and **board**. The tutor's own society on their profile can also be picked from the list.

**Subject names are normalised** so "Maths", "Mathematics" and "math" all match the same tutors.
The rules exist twice, in `src/lib/subjects.ts` (app) and `normalize_subject()` (database), and
a test reads the SQL file and fails if the two lists ever differ.

Migration: `0014_places_and_subjects.sql`.

---

## Notes on migration history (not rewritten)

These are documented rather than "fixed", because rewriting already-applied history would
break Lovable's sync.

- **0010 and 0011 differ.** `0010_tutor_profiles.sql` was written first. Lovable couldn't run it
  as-is on the live database, so it applied `0011_tutor_profiles_compatible.sql` instead. The
  differences: 0011's `tutor_profiles.user_id` references `public.profiles(id)` (0010 references
  the sign-in table `auth.users`), and 0011 doesn't create the `profile-photos` bucket (it was
  created separately in Lovable). On a fresh database both run; 0011 then does nothing for the
  table because it already exists. The live database matches 0011.
- **0012 isn't safe to re-run.** Its "read own" and file-type policies are created without
  "drop if exists" first, so running it twice fails. `0013` drops and recreates all
  profile-photo storage policies in a re-runnable way.
- **A stale `lovable-sync` branch** on GitHub has a migration named `0010_0009_message_language.sql`
  that clashes with the numbering on `main`. It was created when Lovable applied 0009 and is not
  used. It's safe to delete that branch in GitHub.

---

## Testing

- **App logic:** `npm test` (Vitest) covers fees, reminders, imports, paging, profile rules and
  translations.
- **Database:** every migration is run in order on a fresh Postgres 16 database with a small
  stand-in for Supabase's `auth` and `storage` schemas, then scenario tests check the rules
  (consent, publishing, expired plans, retention maths, permissions). These tests live outside
  the repo in the build environment; the SQL scenarios they ran are described in each phase.

---

## Judgment calls

- **Placeholders are visible in search but labelled "sample".** Hiding them would make the
  homepage flow look broken until real schools are added; labelling them is honest. Delete them
  from the admin side once real places are in.
- **Picking a place is optional.** Many parents won't find their school in an early list, so they
  can use what they typed or skip; matching falls back to free-text names.
- **Parent pay links still work when a tutor's plan has ended.** The spec says "anything public"
  should require an active plan. The pay link (`/p/...`) isn't advertising; it's how parents pay
  money they already owe, and blocking it would hurt the tutor's income and the parent. Public
  *discovery* (profile pages, search, sitemaps) does require an active plan.
- **Deleting a student is allowed even after the plan ends.** Removing someone's data shouldn't
  sit behind a paywall.
- **Anonymous month list kept on delete** (see Phase 0 point 5). It contains no personal data and
  keeps retention honest.
- **Retention only counts students with listing consent.** This makes the numbers smaller at
  first, but it's the honest way to use children's data publicly.

## TODO

- (Filled in as phases are completed.)
