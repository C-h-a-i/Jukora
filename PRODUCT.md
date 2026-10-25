# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed by the owner):

- **Parents in Bengaluru** looking for a tuition tutor for their child. They search by area, school, class and subject, often on a phone, often after hearing about tutors in WhatsApp groups. Their job: find a tutor they can trust, nearby, who already teaches children like theirs, and contact them on WhatsApp.
- **Independent home tutors and small tuition centres** in India. They collect fees in cash and UPI, track them in notebooks, and chase parents one WhatsApp message at a time. Their job: get more students, and get paid on time without awkward conversations.

## Product Purpose

Jukora (jukora.in, formerly FeeBook) is a Bengaluru-first tutor marketplace plus fee tracker. Parents find tutors; tutors get a free public page and a fee tracker. The two halves feed each other: a tutor's page shows proof ("Students stay 14 months", "Teaches 4 students from NPS") computed from their own fee records.

Success: parents find and enquire with a fitting tutor; tutors get enquiries and collect fees faster. A stated milestone is ~50 tutors before moving off Lovable.

## Positioning

Proof that comes from real fee records, not from what tutors say about themselves. A neighbouring directory can list tutors; it cannot truthfully show how long students stay or which schools a tutor already teaches, because it has no fee data. Jukora is also free for tutors.

## Operating Context

- Mobile first: most visitors are on phones (designed at 390 px), arriving from WhatsApp links, QR posters and search (area/school SEO pages under `/tutors/area/...`).
- Parent flow: finder (school or area, class, subject, how the child is doing) → ranked results → shortlist/compare → tutor page → WhatsApp enquiry; or leave a request when there are no good matches; verified review if their child is a paying student.
- Tutor flow: Google sign-in → profile-first onboarding → Home (growth-first) → public page, posters/QR, enquiries inbox, view counts → Fees tab: dashboard, one-tap WhatsApp reminders with UPI pay links (`/p/$tutorId`), receipts, "Remind all".
- Three languages: English, Kannada, Hindi. Every visible string lives in `src/lib/i18n.ts`, `src/lib/i18n-kn.ts`, `src/lib/i18n-hi.ts`; Kannada and Hindi load on demand.
- Hosted on Lovable (Lovable Cloud / managed Supabase); `main` syncs both ways and "Publish → Update" puts it live.

## Capabilities and Constraints

- Live: parent finder + results, tutor pages, area/school SEO pages, enquiries, reviews, fee tracking, WhatsApp reminders with UPI links, receipts, posters/QR, admin billing switch, dark mode, homepage and For Tutors ad videos.
- Jukora is free. A paid plan exists behind an admin-only database switch (`app_settings.billing_enabled`); never write "free for now", just "free".
- Stack: React 19, TanStack Router/Start, Tailwind, shadcn/ui (Radix), Supabase. Rules in `AGENTS.md` are binding (route files export only `Route`, self-hosted fonts, on-demand kn/hi text, lazy ad videos, outbound links use `SITE_URL`).
- Terminology: UI says "Area" (stored as `societies`); "tutor", "student", "parent", "enquiry", "fees", "reminder".
- Undecided: whether the remaining decorative 塾 watermarks (homepage hero, For Tutors hero, tutor page header) stay; Kannada/Hindi voiceover for the ads; moving off Lovable (only after ~50 tutors).

## Brand Commitments

- Name **Jukora**, lowercase wordmark whose "j" dot is the vermilion seal with a tick (`src/lib/logo.ts`, `<Logo />` in `src/components/Brand.tsx`). Keep it.
- **The seal means verified.** `<Seal />` stamps only numbers proven by fee records; self-reported claims stay unstamped. The vermilion seal colour is reserved for the seal and the logo dot.
- **Copy is short and plain**, in all three languages.
- No Japanese characters in new brand work (logo, ads).

## Evidence on Hand

Nothing yet: no real tutor pages, parent reviews or usage numbers that can be quoted (confirmed by the owner, Oct 2026). Designs must use honest empty states and real product mechanics, never sample tutors, fake reviews, counts or testimonials presented as real. Existing assets: logo/icons in `public/`, ad videos in `public/ads/`.

## Product Principles

1. **Proof over claims.** Anything that looks verified must come from fee records; everything else reads as the tutor's own words.
2. **Two front doors, one product.** Parents and tutors are equally core; each gets a clear path without the other's clutter.
3. **Phone and WhatsApp native.** Design for a 390 px screen opened from a WhatsApp link; actions hand off to WhatsApp and UPI rather than reinventing them.
4. **Plain, kind, multilingual.** Short words that work in English, Kannada and Hindi; reminders stay polite.
5. **Honest when empty.** Early-stage: no invented numbers, no fake social proof.

## Accessibility & Inclusion

WCAG 2.1 AA (axe scan with zero issues is the bar), 44 px tap targets, one h1 per page, respects reduced motion, works in Kannada and Hindi scripts (Noto fonts on those pages), captions on ad videos.
