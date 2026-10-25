# FeeBook changes: the parent marketplace build

This file explains, in plain language, what changed in this round of work, why, and what's
still left to do. It's written so you can follow it even if you're new to the codebase.

## Renamed to Jukora, with a new look

**Name:** FeeBook is now **Jukora** (jukora.in), from *juku* (塾), Japanese for a neighbourhood tuition class.
Every screen, message, poster, page title, legal page, share link and app setting says Jukora, in all three
languages. The UPI payee name is "Jukora". Internal browser storage keys keep their old names so returning
visitors don't lose their language or shortlist. Database migrations only mention FeeBook in comments, so the
database needed no changes.

**Look: "the after-school study room".**
- **Palette:** cool indigo-tinted paper, sumi-ink text, *ai* indigo as the main colour, *shu* vermilion used only
  for the seal, matcha green for "done", and yuzu yellow for the main call to action on indigo.
- **Type:** Zen Maru Gothic (rounded) for headings and the wordmark, Zen Kaku Gothic New for reading text. Kannada
  and Hindi fall back to Noto.
- **The seal:** the logo is a tilted vermilion hanko with 塾 next to a lowercase "jukora" wordmark
  (`src/components/Brand.tsx`). The same seal stamps verified proof on results, tutor pages and For Tutors.
  Self-reported claims stay unstamped.
- **Homepage:** a faint ruled-notebook background behind the promise. The finder card sits on it like a sheet,
  and the seal is pressed onto it once on load (no motion if the visitor turned motion off). Below that: a numbered
  row instead of cards, trust points as a plain list, and an indigo tutor band with a yuzu button.
- **Icons and share image:** new favicon, app icons (seal with 塾) and default link-preview image. Posters and
  link previews use the new palette, fonts and seal logo.
- **Accessibility:** axe (WCAG 2.1 AA) shows zero issues on every public and signed-in page, in English and
  Kannada, including colour contrast.

**Switching the domain (done in Lovable):** add jukora.in as the primary domain and keep getfeebook.in
redirecting to it. Add jukora.in to the sign-in redirect URLs. See the reply for the steps.

---

## In one paragraph

FeeBook used to be only a fee tracker for tutors. It's now also a place where **parents find
tutors**: they answer a few taps (school or apartment, class, subject, how the child is doing)
and see tutors ranked by who already teaches children from the same school or society, using
numbers FeeBook can prove from real fee records. Parents enquire on WhatsApp, can leave a request
when there are no good matches yet, and (if their child is a paying student) can leave a verified
review. Tutors get a better public page, posters, an enquiries inbox, view counts and a
growth-first Home screen, with fee tracking framed as what earns their verified badges.

| Phase | What | Commit |
|---|---|---|
| 0 | Fixes: paging, permissions, consent, deletes, photos, 404s, publish rules | `Phase 0` |
| 1 | Parent-first homepage, shared schools/societies, subject names | `Phase 1` |
| 2 | Ranked results, shortlist/compare, SEO pages, sitemap | `Phase 2` |
| 3 | Request a tutor, demand view, requests for tutors | `Phase 3` |
| 4 | Tutor page redesign, link previews, QR posters | `Phase 4` |
| 5 | Enquiries pipeline, private view counts | `Phase 5` |
| 6 | Growth-first Home, Fees tab, profile-first onboarding | `Phase 6` |
| 7 | Verified reviews | `Phase 7` |
| 8 | Design system, accessibility, speed | `Phase 8` |

## How to apply the database changes

Each phase that touches the database adds one new file in `drizzle/migrations/`. Database
changes only take effect when they're run against the live database, so ask Lovable to apply
each one **in this order**, exactly as written, **before publishing** the new app version:

1. `0014_places_and_subjects.sql` (Phase 1)
   - then run the data file `drizzle/seed/0014_placeholder_places.sql` (the 10 sample schools and
     societies). It's kept separate because Lovable's migration tool doesn't allow data inserts.
2. `0016_search.sql` (Phase 2)
3. `0017_demand_leads.sql` (Phase 3)
4. `0018_profile_page.sql` (Phase 4)
5. `0019_enquiries_and_views.sql` (Phase 5)
6. `0020_reviews.sql` (Phase 7)
7. `0027_free_mode.sql` (free mode and the billing switch, see below)
8. Data: `drizzle/seed/0030_real_schools_central_east.sql` (real schools, removes the samples; data tool)
9. Data: `drizzle/seed/0031_areas.sql` (52 areas for the "Area" choice; data tool)

Phase 0 (`0013_phase0_fixes.sql`) is already live: Lovable applied it as
`0015_phase0_fixes.sql`. Phases 6 and 8 have no database changes. Every migration in this round is
**safe to run more than once**, so if you're unsure whether one was applied, running it again is
harmless.

Until they're applied, `src/lib/pending-database.ts` (added by Lovable) lets the app compile
against the not-yet-installed tables and functions. Once the migrations are live and Lovable
regenerates the database types, screens can switch back to the normal client.

If the app is published before a migration is applied, the new screens show a friendly error or
empty state (and the tutor page still loads without reviews), but nothing breaks permanently.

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

## Phase 2: Results and search-engine pages

**Results (`/find`).** The database function `search_tutors` returns ranked tutor cards and, for
each, a short **reason** it was shown. Only published tutors with an active plan appear.

- **Filters** (a tutor is left out if they don't fit): subject ("Maths" = "Mathematics"; tutors
  who teach "all subjects" count), class, budget and where classes happen. A tutor who left a
  field empty on their profile isn't excluded for it.
- **Ranking**, in order: already teaches 2+ children from the parent's school or society
  (counted from FeeBook records, only students with listing consent) → strengths that suit the
  child's level ("Finding it hard" prefers "Turning students around", "Building basics"…) →
  same board as the school → same area → how complete the profile is → retention.
- **Cards** show photo, fees, area, the top strength, retention, where they teach, and the reason,
  clearly marked **"Verified from FeeBook records"** (school/society counts, retention) or
  **"Said by the tutor"** (everything else).
- **Filter chips** at the top show each answer; tapping one removes it.
- **Shortlist and compare**: parents can shortlist up to 3 tutors (saved in their own browser
  only) and compare them side by side.
- **Sticky WhatsApp button** at the bottom messages the first shortlisted tutor (or the top
  result) with a pre-filled message: subject, class and school.
- **Close matches**: when fewer than 5 tutors fit everything, up to 6 tutors who miss one thing
  (subject, class or budget) are shown below, each labelled with what doesn't match.

**Search-engine pages.** `/tutors/school/<school>/class-10/maths` (and `/tutors/society/...`)
are rendered on the server so Google can read them. `?level=struggling` re-ranks the same page,
and the canonical address always drops it so Google sees one page. Each page lists tutors as
structured data (`ItemList`). Pages for **placeholder** places, or with no tutors, are marked
`noindex`. Unknown schools, classes or subjects return a real 404.

**Sitemap.** `/sitemap.xml` lists the main pages, every published tutor page and the school/
society pages that have at least one tutor with 2+ consenting local students (never
placeholders). `robots.txt` points to it.

Migration: `0016_search.sql`.

---

## Phase 3: When there aren't enough tutors yet

Early on, many searches will find few tutors. Instead of a dead end:

- **Close matches** (from Phase 2) show tutors who miss just one thing.
- **"Request a tutor"** appears under the results whenever fewer than 5 tutors fit (on `/find`
  and the search-engine pages). The parent leaves their name, WhatsApp number and an optional
  note; what they already chose (school, class, subject, level, budget, mode) is attached
  automatically. They must tick a consent box saying the request will be shown to matching
  tutors. Stored in a new `demand_leads` table through the `request_tutor` function only.
  - Limits: the same request from the same number within 7 days isn't duplicated, at most 3
    requests per number per day, and at most 300 per hour overall (protects against spam).
  - Requests older than 90 days are deleted automatically (each new request clears old ones).
- **Tutors see matching requests** on their Home screen ("3 parents are looking for a tutor like
  you"): only open requests from the last 30 days whose subject and class fit their profile, and
  only if their page is published and their plan is active. Requests from their own society,
  their students' schools/societies or their area are marked "Near you" and shown first. One tap
  opens WhatsApp to the parent with a message that includes the tutor's page link.
- **Admin demand view** at the top of `/admin`: requests grouped by place × subject × class for
  the last 30/90/365 days, shaded by volume, with how many live tutors could serve each one.
  Rows showing **"No tutors"** are where to recruit next.
- The privacy policy now explains parent requests.

Migration: `0017_demand_leads.sql`.

---

## Phase 4: The tutor's public page, redesigned

`/t/<slug>` is now laid out the way a parent decides:

1. **Hero**: photo, name, headline, subjects, area, experience, fees, and the WhatsApp button.
2. **Verified stats strip**: average stay, how many came back this year, and students on
   FeeBook (only at 3+), all computed from fee records.
3. **Best for**: plain-language fit ("Children who are finding it hard") worked out from the
   strengths the tutor picked, then the strengths themselves.
4. **Fees**, **Classes and timings**, **Trusted locally** (schools/societies), **Results**,
   **About**.
5. **Reviews from parents**: an honest empty state for now (filled by Phase 7).
6. A **sticky "Enquire on WhatsApp"** button on phones.

**Every section says where it comes from**: "Said by the tutor", "Verified from FeeBook
records" (green), or "Verified by parents" (reviews). Parents can see at a glance what's a
claim and what's proven.

The schools/societies list now uses the proper names from the shared list when a student is
linked to it, and never shows placeholder places.

**Link previews.** When a published page is saved, the tutor's browser draws a 1200×630
preview card (name, subjects, classes, area, fees, a verified stat) and stores it in their
photo folder. `getfeebook.in/t/<slug>/og.png` serves it from our own domain. If there isn't one,
it falls back to `/og-default.png`. Drawing in the browser means Kannada and Hindi names render
correctly, and the server only streams a file, which works on Cloudflare with no extra
libraries.

**Posters.** The profile editor has "Posters and QR code": an **A4 poster** to print (door,
society notice board) and a **square image** for WhatsApp status. Both have a large QR code to
the page, made with the existing `qrcode` package, in the tutor's chosen language.

Migration: `0018_profile_page.sql`.

---

## Phase 5: Enquiries

**For parents.** "Enquire on WhatsApp" on a tutor's page now opens a short form: name,
WhatsApp number, child's class, subject, how the child is doing, school/apartment, where classes
should happen, preferred time, a note, and a consent tick. Tapping **Continue on WhatsApp** saves
the enquiry and opens WhatsApp with all of it written out, ready to send. If saving fails for any
reason, WhatsApp still opens, so a parent is never blocked. A "Skip and message directly" link is
always there too.

**For tutors: the Enquiries tab.** A new tab lists every enquiry with a simple pipeline:
**New → Contacted → Demo class → Joined**, or **Not joining**. The counts double as filters.
Tapping WhatsApp on a new enquiry moves it to Contacted automatically. When an enquiry is marked
**Joined**, the add-student form opens already filled in (parent name, number, class, subject,
school), and the enquiry is linked to the new student.

**Privacy and limits.**
- Enquiries are stored in a new `enquiries` table that only that tutor can read. Parents create
  them only through `create_enquiry` (consent required). Tutors can change status and delete,
  but can't edit what the parent wrote.
- Limits: one enquiry per parent per tutor per day, 5 per parent per day, 100 per tutor per day.
- **Purge:** closed enquiries (joined / not joining) are deleted 6 months after closing, and
  everything after 12 months. This runs automatically whenever a new enquiry arrives.

**Profile views.** Each visit to a tutor's page counts once per visitor per day. The browser
keeps a random ID; the database stores only a SHA-256 hash of (ID + tutor + day) for two days,
then just the daily total. No IP addresses are stored. A tutor viewing their own page doesn't
count. `get_my_growth()` returns views (7 and 30 days) and enquiry counts for the Home screen.

The privacy policy now covers enquiries and page views.

Migration: `0019_enquiries_and_views.sql`.

---

## Phase 6: The tutor app puts growth first

**New Home** (what tutors see after signing in):
- **Page completeness meter** with the percentage, live/draft status, and the next 3 most
  useful things to add ("a photo, what you're best at, your timings"), plus Edit my page.
- **Views this week, views in 30 days, enquiries in 30 days**, and a "1 new enquiry" banner.
- **Parents looking for a tutor like you** (Phase 3's matching requests).
- **Share your page**: the link, Share on WhatsApp, Copy link, Get posters.
- The parent-consent reminder and the install-app card.
- **"Unlock verified badges"**: fee tracking is presented as what earns trusted numbers on the
  page, with a one-line summary of what's left to collect this month.

**Fees moved to their own tab.** The old Home is now **Fees** (`/fees`), with the month
switcher, unpaid list, reminders and mark-paid flows exactly as before; "Remind all" still opens
the same screen, whose back button now returns to Fees. Bottom tabs: **Home · Enquiries · Fees ·
Students · Settings**. Remind is no longer its own tab; it lives inside Fees.

**Onboarding is profile-first.** After name and tutor/centre, the welcome screen lists three
steps (create your page → share it → track fees to unlock verified badges) and goes straight to
the page editor.

---

## Phase 7: Verified reviews

Reviews on FeeBook can't be faked, because they only come from parents FeeBook already knows paid
the tutor.

**Asking.** On a student's page, **Ask parent for a review** creates a private link and opens
WhatsApp to that student's parent. Rules (in the database, `create_review_invite`):
- the student must have a fee payment recorded in the last 6 months ("paying students only");
- one invite per student every 6 months;
- the link (`getfeebook.in/r/<token>`) is valid for 30 days. The token is 64 random characters,
  and the database stores only its SHA-256 hash, so even FeeBook can't rebuild a link.

**Writing (parent, no account).** A star rating, a fixed list of tags (Explains clearly, Patient,
Marks improved, Regular tests, Keeps parents updated, Punctual, Good exam preparation) and
optional text. The parent can **edit or delete for 30 days** with the same link.

**Safety.**
- Reviews containing **phone numbers or links** are held automatically (the form warns as you
  type; the same rule runs in the database and in the app, and tests check they agree).
- Anyone can **Report** a review: once per review per browser, max 10 reports a day per browser
  (hashed browser ID). **3 reports hold** the review.
- Held and reported reviews appear in **Reviews to check** on `/admin` with Publish / Remove.
- The tutor can **reply** (shown under the review) but **can't edit or delete** reviews. They see
  all their reviews, including held ones, on the new Reviews screen (linked from Home).

**On the public page.** Reviews are listed only once there are **at least 2** (one review could
identify a family). The section shows the average rating, **"N reviews from M parents
invited"**, tag counts, each review as "Verified parent · month", and the tutor's reply. With one
review it says so and explains that reviews appear from 2.

The privacy policy now covers reviews.

Migration: `0020_reviews.sql`.

---

## Phase 8: Design system, accessibility and speed

The look stays warm and calm (cream background, deep teal, Sora headings, Manrope text, Noto
Kannada/Devanagari), but it's now one consistent system that passes accessibility checks.

**One set of tokens** in `src/styles.css`: colours, radius, two shadows (`shadow-soft`,
`shadow-lift`), a 44px tap size (`tap` utility), motion timing, plus Tailwind/shadcn mappings.
Components use these instead of one-off colours (e.g. the results page's hard-coded green
WhatsApp button now uses the shared `whatsapp` style).

**Contrast (WCAG AA).** Every main text/background pair was measured. Four failed and were
darkened slightly:
| Pair | Before | After |
|---|---|---|
| Green "verified" text on its light green background | 3.9 : 1 | 5.3 : 1 |
| White text on the WhatsApp button | 3.3 : 1 | 5.0 : 1 |
| Green text on the page background | 4.3 : 1 | 5.8 : 1 |
| Red (delete/error) text on the page background | 4.5 : 1 | 5.3 : 1 |

**Touch and keyboard.**
- Every button is at least 44px tall (the small button size went from 36px to 44px). The
  language switcher, logo link and filter chips were enlarged too. An automated check on the
  tutor page finds no tappable element under 40px.
- A clear focus outline appears for keyboard users on every link, button and field.
- Inputs have labels (the school/society search box gained one); star ratings, tags and level
  choices announce their selected state to screen readers.
- `<html lang>` follows the chosen language, and Kannada/Hindi text gets extra line height.

**Motion.** Skeleton placeholders replace spinners on signed-in screens, the tutor editor and the
pay page. With "reduce motion" switched on in the phone's settings, all animations and smooth
scrolling are turned off.

**Speed on slow networks.**
- `useTutorProfile` moved from the editor's route file to `src/lib/tutor-profile.ts`, so Home and
  Fees no longer pull in the whole editor (each route is its own download).
- Images have fixed sizes (no layout jumps); result cards and admin screenshots load lazily; the
  tutor photo on their page loads first.
- The `/for-tutors` hero image is now WebP (175 KB → 100 KB).

**Language switcher on every parent page**, now including privacy, terms and the parent pay page
(which starts in the tutor's chosen language and can be switched). Parents never need an account,
and there are no pre-ticked boxes or hidden costs.

---

## Free mode and the billing switch

FeeBook is **free**, so we can onboard the first 50+ tutors. The ₹199/month plan is still
built in and can be switched back on in one tap, with no new release.

**How it works**

- One setting in the database, `app_settings.billing_enabled`, controls billing. It's **off** by default:
  with no settings row at all, FeeBook is free.
- While it's off:
  - every tutor can add and edit, whatever their old trial says;
  - every published tutor appears in search, on their page, in parent requests and in reviews;
  - the app hides all prices, trial banners, the paywall and the pay page. Settings shows "Plan: Free",
    and `/pay` and `/paywall` send tutors to Home;
  - the For Tutors page, sign-up page and Terms just say "Free" in all three languages (no "for now").
    The Terms keep one line: if a paid plan is ever introduced, existing accounts get at least 30 free days.
  - error messages no longer blame "your plan may have ended"; they ask the tutor to check their internet.
- **To start charging:** Admin → Billing → "Turn on the paid plan…". Choose the trial length
  (default 30 days) and confirm. Every tutor without a paid month gets a fresh trial from that moment,
  so nobody is locked out on day one. When their trial ends, the old ₹199 rules apply.
- **To go back to free:** Admin → Billing → "Turn billing off". This takes effect immediately and
  doesn't change anyone's trial or paid month.
- Changing the **price** is still the `PLAN_PRICE` setting in `src/lib/config.ts`.

**Promise on the site:** the free-mode Terms and For Tutors page say existing tutors get at least 30
days of free use once charging starts. The Admin switch defaults to 30 days and warns if you go lower.

**Database:** `0027_free_mode.sql` (Lovable applied it as `0028_free_mode.sql`, the same content) (schema only, safe to run more than once). It adds
`app_settings`, `billing_enabled()`, `billing_status()` (public), `set_billing()` (admin only), and
updates `can_write()` to "billing off, or the old trial/paid rules". Apply it with Lovable before
publishing. Until then, the app treats billing as off, but the database still uses the old trial rules.

---

## Final pre-launch check

- **Production build** run in Cloudflare's own runtime (how Lovable hosts it): every page answers correctly, the
  sitemap, robots.txt, app manifest and service worker are served, and the browser sweep is clean in English,
  Kannada and Hindi. Download size: about 100 KB compressed main code, plus 46 KB of text for all three languages.
- **Friendly error page everywhere:** if a page fails to load (for example the database doesn't answer), visitors
  now get "This page didn't load / Try again / Go to FeeBook home" in their language, instead of the router's bare
  "Something went wrong". The screen lives in `src/components/RouteError.tsx` and is the router's default.
- **Accessibility (axe-core scan, WCAG 2.1 AA):** fixed unnamed progress bars (profile, reminders), added main
  areas to the sign-in and parent pay pages, and gave the pay page and review link proper headings. The scan now
  shows zero issues on every public and signed-in page, in English and Kannada.
- **With sample tutors:** results show "Teaches 4 students from Koramangala" and "Based in Koramangala". The area
  landing page becomes indexable with structured data, and the tutor page's enquiry opens WhatsApp with the details.
- **Live database lockdown:** an anonymous visitor can't read any private table, call any admin function, or
  insert schools or change billing.

---

## Level question and tutor strengths

- **Parents** can answer "How is your child doing?" with **"I'd rather not say"**. No level is used, so tutors of
  every level are shown (en/kn/hi).
- **Tutors** pick **up to 4 strengths** (was 3; the database already allowed 4). Each option now has a tick box and
  there's a "2 of 4 picked" counter, so it's clear several can be chosen, for example both "Turning struggling
  students around" and "Olympiad & competitive exam prep" (renamed from "Competitive exams"). It stays capped so
  "what you're best at" still means something in the ranking.

---

## Third check (after the visibility revamp)

- **Payment email headers:** a tutor's name went into the subject of the payment-proof email unchanged. A name
  containing a line break could have added hidden headers (such as Bcc) to the email sent from the admin's Gmail.
  Line breaks and control characters are now stripped from header values. This only applied while billing is on.
- **Homepage wording:** "Four quick questions", but the finder has five steps (the fifth is optional). It now says
  "A few quick questions" in all three languages, and "school and area" to match the new Area choice.
- Checked on live data: school and area suggestions ("NPS", "BSK", "kora"), the full parent finder through to
  results and the request form, area and school landing pages with correct addresses, the profile Area box
  (picked area links to the list), a student's typed area ("Indira Nagar" → Indiranagar, linked), Google
  button, and no hydration errors on any public page in English or Kannada.

---

## Visibility first: new For Tutors page and Home screen

FeeBook now sells itself to tutors as a way to **get more students**. Fee tracking is still there, but as a
supporting feature that also earns a tutor's verified badges.

- **getfeebook.in/for-tutors** is rebuilt: "Get more students. Free." hero with a phone showing an example tutor
  page (proof badges, a parent's WhatsApp enquiry arriving), 3 steps to the first enquiry, "proof, not claims"
  (a typical listing next to a FeeBook page), fee tracking as "Run your tuition from the same app", an FAQ
  (free, commission, phone number, students, centres, areas) and a closing call. Billing-aware: if the paid plan
  is switched on, the headline, button and FAQ show the trial and price instead. English, Kannada and Hindi,
  checked on phone and desktop. Headings get extra line spacing in Kannada and Hindi.
- **Home after login** leads with the tutor's page: photo or initials, name, headline, live/draft, completeness
  and what to add next, then a big "Share on WhatsApp" with copy link, view page, posters and edit. Without a page
  it's one clear card, "Get found by parents near you". Views and enquiries follow; fees sit at the bottom as
  "Fees and reminders", with the badge explanation.
- **Google sign-in** (added in Lovable) now speaks Kannada and Hindi too. The sign-in screen moved to
  `src/components/AuthPage.tsx`. Exporting it from the route file broke the router's code splitting, and a
  signed-out visit to `/home` crashed before recovering. Lovable's sign-in tests still pass.

---

## Areas instead of apartments / societies

Parents now choose **School** or **Area**, not "Apartment / society". The app's societies list holds
**52 Bengaluru areas** (the database table keeps its name, `societies`, so nothing in the database had to change).

- **Data file:** `drizzle/seed/0031_areas.sql` (data only, safe to run more than once). It's generated from
  `src/lib/areas.ts`, and a test checks the two match. Each area has the other names people use
  ("Halasuru" → Ulsoor, "BSK" → Banashankari, "HRBR Layout" → Kalyan Nagar, "Kaikondrahalli" → Sarjapur Road).
- **Tutor profile:** the separate Area and Society boxes are now one **Area** box that picks from the list.
  Typed areas are snapped to the list's spelling and linked on save. Search uses it twice: "Based in
  Koramangala" when a parent picks that area, and "near" for that area's schools.
- **Student form:** "Society / apartment" is now "Area where the student lives". Typed areas are linked to the
  list on save, so "Teaches 4 students from Koramangala" counts correctly.
- **Wording** changed from apartment/society to area in all three languages: homepage, results, request
  form, public page, privacy page. Tips about sharing on an apartment's WhatsApp group or notice board stay.
- **Search-engine pages:** `/tutors/area/<area>/class-10/maths`. Old `/tutors/society/...` links still work,
  and the sitemap lists the `/area/` address.

---

## Real schools for the launch areas

The 10 sample schools and 10 sample societies are replaced by **41 real schools** across the launch areas:
Indiranagar, Ulsoor, MG Road, Richmond Town, Vasanth Nagar, Richards Town, Koramangala, Whitefield,
Marathahalli, Varthur, Sarjapur Road, Bellandur, Sadashivanagar and Malleshwaram. No societies yet.

- **Data file:** `drizzle/seed/0030_real_schools_central_east.sql`. It's data only, so run it with
  Lovable's data tool, not as a migration. It deletes the samples, then adds or updates the real schools.
  It's safe to run more than once.
- Each school has the short names parents type ("NPS", "TISB", "Bishop Cotton Boys", "DPS East"), an area and,
  where clear, its main board. Board is left empty for schools that run several (Inventure, Oakridge,
  Asia Pacific, Ekya ITPL).
- **Areas:** `src/lib/areas.ts` lists the 18 launch areas with the exact spellings used for the schools.
  The tutor profile's Area box suggests them, and saving fixes casual spellings ("koramangala",
  "Halasuru" → "Koramangala", "Ulsoor"). Search counts a tutor as "near" a school when the areas match.
- Sources: school directories (uniapply, ezyschooling, edustoke, careers360) and the schools' own sites. Only
  schools whose area could be placed confidently are included. To add more, copy a line in the data file.

---

## Second bug sweep (after free mode)

- **Older dues after 3+ years:** the 36-month look-back counted forward from when a student was added, so after
  three years the most recent unpaid months would have disappeared. It now looks back from the current month.
- **Student import:** plain CSV files (bare commas, e.g. `Riya,9876543210,500`) glued the phone and a 3-digit fee
  together, so those rows were rejected. Thousands separators ("2,500") are now only removed on typed lines.
- **Links on posters and in reminders** used whatever address the app was opened on (e.g. a preview address).
  Share links, poster QR codes and "Pay now" links now always use getfeebook.in.
- **Payments with the date cleared** failed to save; they now use today's date.
- **Fee range typed backwards** ("₹2,500 to ₹1,500") is now saved the right way round.
- **Parent review page:** a failed submit showed the tutor's "Couldn't create the link" message; it now has its own
  message in all three languages.
- **Labels:** the student form, profile form, Settings and the Students filters had labels that weren't tied to
  their boxes (screen readers couldn't read them; tapping a label did nothing). Fixed with a shared `FormField`.
- Home's "new enquiries" count refreshes as soon as an enquiry is handled.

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
- **`0015_phase0_fixes.sql` is a copy of `0013_phase0_fixes.sql`.** Lovable applied Phase 0 to the
  live database under its own file name. The two files are identical and safe to run twice, so
  both stay; the search migration was renumbered to `0016` to follow it.
- **A stale `lovable-sync` branch** on GitHub has a migration named `0010_0009_message_language.sql`
  that clashes with the numbering on `main`. It was created when Lovable applied 0009 and is not
  used. It's safe to delete that branch in GitHub.

---

## Testing

- **App logic:** `npm test` (Vitest, 71 tests) covers fees, reminders, imports, paging, profile
  rules, translations, subject names (including a check that the app and database lists match),
  the parent's answers in the URL, filter chips, shortlist limits, sitemap XML, "Best for",
  next profile steps and the review hold rule.
- **Database:** all migrations (28 files, including Lovable's copies) are run in order on a fresh Postgres 16 database with a small
  stand-in for Supabase's `auth` and `storage` schemas, then 55 scenario checks run (the paid-plan ones with billing switched on), including: free mode
  and the billing switch (who can change it, trials on switch-on, paid tutors untouched),
  consent and listing consent, count and badge privacy (2+/3+ thresholds), publish rules,
  expired plans hidden everywhere, photo rules, retention maths, admin-only school lists, search
  ranking and filters, sitemap contents, request/enquiry consent, dedupe and rate limits, purges,
  hashed view counts, review invites (paying students, 6-month limit, hashed tokens), auto-hold,
  reports, the 30-day edit window, and that strangers and other tutors can't read private tables.
  These scripts live outside the repo in the build environment.
- **In the browser:** every new screen was checked on a 390px-wide phone screen in English,
  Kannada and Hindi, with the live database replaced by sample data: homepage flow, results,
  compare, request form, SEO page 404s, sitemap, tutor page, enquiry form → WhatsApp, link-preview
  image and posters, signed-in Home/Enquiries/Fees, "Joined → add as student", review page and
  public reviews.

---

## Judgment calls

- **Placeholders are visible in search but labelled "sample".** Hiding them would make the
  homepage flow look broken until real schools are added; labelling them is honest. Delete them
  once real places are in (admins can edit the lists; a form for it is a TODO).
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
- **School/society badges need 2+ students.** One student from a school could identify that
  child, so counts of 1 are never shown or used to rank.
- **Parent requests show the parent's number to matching tutors.** The spec asks for a wa.me
  handoff, which needs a number. It's limited to tutors whose subjects and classes match, with an
  active plan, and the parent agrees to exactly this on the form.
- **The preview image is drawn in the tutor's browser, not on the server.** Server image
  libraries need large WebAssembly files that may not run on Cloudflare's free tier, and they
  render Kannada/Hindi poorly. The server route just serves the stored file, with a fallback.
- **The results page itself is `noindex`.** `/find?...` has endless combinations; the clean
  `/tutors/...` pages are the ones meant for Google.
- **An enquiry always reaches WhatsApp.** If saving the enquiry fails (bad network, rate limit),
  WhatsApp still opens with the message. Losing a row in the tutor's inbox is better than losing
  a parent. "Skip and message directly" is also always there.
- **"Paying student" means a fee payment recorded in the last 6 months.** That's what FeeBook can
  actually prove. A tutor could record a fake payment to invite a friend, but they'd need a real
  student with the parent's real WhatsApp number, and one invite per student per 6 months caps it.
- **Reviews are anonymous on the page** ("Verified parent · month"), because they're about
  children. The 2-review minimum also stops a single review from identifying a family.
- **Remind is no longer a bottom tab.** Five tabs is the most that fit comfortably on a phone, and
  the spec puts Enquiries first. "Remind all" is one tap from the Fees tab, unchanged.
- **Small buttons got bigger (36px → 44px).** This makes some screens a little taller, but the
  spec asks for 44px tap targets and many tutors use the app one-handed.
- **Kept the existing look rather than redesigning it.** The spec asks to extend, not rebuild; the
  cream/teal palette, Sora and Manrope already felt warm and trustworthy, so Phase 8 made them
  consistent and accessible instead of replacing them.

## TODO

**Before launch**
- Apply the migrations above in order, then publish.
- Replace the 10 placeholder schools and 10 placeholder societies with real ones (admin only;
  for now through the database, see the next item).
- Have a native speaker proofread the Kannada and Hindi text (all three languages sit side by
  side in `src/lib/i18n.ts`).
- Send yourself a test enquiry, request and review end to end on the live site.

**Next features**
- **Notify tutors automatically** about new parent requests and enquiries (WhatsApp Business API,
  push or email). Today tutors see them when they open the app.
- **Admin screens to add/edit schools and societies** (with aliases). The database already
  allows admin-only edits; there's no form for it yet.
- **Real distance.** "Same area" is matched by area name today. Storing map coordinates for
  schools, societies and tutors would allow "within 3 km".
- **Verified outcomes** for ranking ("level fit ... and later verified outcomes" in the spec):
  e.g. marks before/after recorded by tutors and confirmed by parents in reviews.
- **Translate the privacy policy and terms.** The pages now have the language switcher, but the
  legal text itself is still English only.
- **Formatting:** `npx eslint src --fix` would reformat ~1,700 lines to the Prettier style. It was
  left alone to keep these commits readable and avoid clashing with Lovable's edits.
- Per-tutor **"report a problem"** for parents (beyond reporting reviews).

## Bold redesign check (Lovable "Tokyo study notebook")
- Reviewed Lovable's 25 commits: visual layer only (tokens, patterns, subject line colours, buttons/inputs/badges, homepage, For Tutors, results, tutor page, students list, poster, icons). No logic, route, database or translation changes.
- Checks: typecheck, 78 tests, production build, axe (wcag2a/aa/21aa + best-practice) on 5 public pages x 3 languages x phone/desktop and 6 signed-in screens x 2 languages: 0 issues, no sideways scroll, one h1 per page.
- Fixes: language switcher tap targets raised to 44px and restyled with the ink outline; onboarding screen now has a main landmark.
- Dark mode (added by Lovable): axe clean in all pages and languages. Toggle label is now translated (en/kn/hi), toggle is 44px, and the sign-in/sign-up switch link is 44px tall.

## Speed
- Measured the live site on a simulated slow 4G phone: the Google Fonts stylesheet was 171 KB (fetched twice), more than all the app code; first paint ~2.5 s.
- Self-hosted fonts (Latin subsets + 塾/１２３ only), preloaded the two first-paint fonts. Kannada/Hindi fonts only load on Kannada/Hindi pages; ₹ uses the phone's font.
- Kannada and Hindi text split into their own files, loaded only when picked (English text 46 KB → 13 KB compressed).
- For Tutors and Terms pages no longer wait more than 300 ms on the billing check.
- Result on the production build, same throttling: home page ~650 KB → ~340 KB, first paint ~2.5 s → ~1.0 s. Tests 80 passing; axe clean in en/kn/hi.

## Ads with sound, on the site
- New 27 s parent ad and 37 s tutor ad with an AI voiceover, original synthesised music and sound effects. Made in 9:16 (reels), 16:9 and 4:5.
- Parent homepage ("See Jukora in 30 seconds") and For Tutors ("How Jukora gets you more students") show the ad: 16:9 on wide screens, 4:5 on phones (720p web encodes, ~0.85–1.35 MB), loaded only when near the screen, autoplays muted in view (not with reduced motion), play/pause and sound buttons, English captions track, "Video in English" note on Kannada/Hindi pages.
- Labels in en/kn/hi. Checks: 80 tests, build, axe clean in all three languages, no sideways scroll, autoplay and sound toggle verified in a browser.

## New logo
- Logo B: "jukora" in Zen Maru Gothic Black outlines with the dot of the j replaced by the vermilion tick seal (no Japanese characters). Vector data in `src/lib/logo.ts`; header logo, poster/link-preview canvas logo, favicon (SVG + ICO), app icons (192, 512, maskable, Apple) and the default link-preview image all use it.
- Homepage hero stamp now shows the tick instead of 塾.

## Feature showcases, critiques and an audit (25 Oct 2026)
- **Design docs.** PRODUCT.md (who Jukora is for) and DESIGN.md ("The Study Notebook": paper, ink outlines, hard sticker shadows, one yellow call to action, the seal only for proof), with `.impeccable/design.json`.
- **Homepage.** Wider, two-column hero on desktop with the trust points; the finder shows your answers as chips you can tap to change, short class labels, keeps itself in view on phones and moves focus to each new question, and says when a typed subject can't be read. Five feature chapters with labelled "Example" scenes built from the app's own text, a "Start the 5 questions" link, "Why a tutor near you?" above the video, and a calm closing card with the one yellow "Start now". Subtitle no longer promises tutors that aren't there yet.
- **For Tutors.** A notebook contents page of all 13 features; three parts (Get students, Get paid on time, Run your tuition) that open as divider pages and close with the sign-up button and a part-specific note; lighter features shown side by side on wider screens and as one "Also in this part" list on phones; a reassurance row under the hero button; Example stickers on the phone and the listing scene, and the star line no longer carries the seal; deeper yellow hero in dark mode.
- **Everywhere.** Grid paper visible in light and dark mode; branded 404 page in three languages; restyled server-error page; missing-tutor page has a real heading; focus ring on the profile link field; sign-in tab title follows the page; the last 塾 watermark and its two font files removed.
- **Speed.** The Supabase client loads on first use (lazy sign-in middleware in `src/lib/auth-middleware.ts`, loaders, school search, billing check). First-load JavaScript is about 169 KB gzipped, down from about 225 KB.
- Checks: 80 tests, build, axe with zero violations on the public pages in light and dark, no sideways scroll at 375 px in en/kn/hi.
- Still to do: native proofreading of the new Kannada and Hindi copy; check the finder's scroll-into-view on a real phone.

