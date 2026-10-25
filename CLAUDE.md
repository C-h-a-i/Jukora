# Jukora — start here

Jukora (jukora.in, formerly FeeBook) is a Bengaluru-first tutor marketplace + fee tracker for Indian tuition tutors.
Parents find tutors by area/school/subject; tutors get a free page whose proof ("Students stay 14 months",
"Teaches 4 students from NPS") comes from their own fee records. Free for now; a paid plan sits behind a
database switch. Hosted and backed by Lovable (Lovable Cloud = a managed Supabase project); this repo
(`C-h-a-i/feebook-tutor`, branch `main`) syncs both ways with Lovable.

**Read before changing anything:**
- `AGENTS.md` — architecture, security and speed rules (billing switch, route files export only `Route`,
  fonts, on-demand Kannada/Hindi text, ad videos, logo data). Follow it.
- `CHANGES.md` — what was built and checked, in order.

## Working rules the owner (Chaitanya) cares about
- Copy is short and plain. Never write "free for now" — just "free".
- Every visible string lives in `src/lib/i18n.ts` (English), `src/lib/i18n-kn.ts` (Kannada) and
  `src/lib/i18n-hi.ts` (Hindi). New text goes in all three.
- Mobile first (390 px), WCAG AA contrast, 44 px tap targets, one h1 per page.
- No Japanese characters anywhere on the site (the last 塾 watermarks were removed in Oct 2026).
- Before design or copy changes, list the exact changes and get the owner's OK; change only what's approved.
- Don't rewrite pushed git history (Lovable sync). Push small, working commits to `main`.
- Database changes are migrations in `drizzle/migrations` (journal-driven); data files go in `drizzle/seed`.

## How to check work
- `npx tsc --noEmit`, `npx vitest run` (80 tests), `npx vite build`.
- Design docs: `PRODUCT.md` (who it's for), `DESIGN.md` ("The Study Notebook" design system) and
  `.impeccable/design.json`; critique and audit reports are in `.impeccable/critique/`.
- Check pages in a real browser at 390 px and desktop in en/kn/hi; run an axe scan.
- Lovable's "Publish → Update" is what puts `main` live on jukora.in.

## State as of 25 Oct 2026
- Live features: parent finder + results, tutor pages, area/school SEO pages, enquiries, reviews,
  fee tracking, WhatsApp reminders with UPI links, receipts, posters/QR, admin billing switch.
- Recent: "Tokyo study notebook" bold redesign (Lovable), dark mode, speed work (self-hosted fonts,
  lazy kn/hi), ads with voiceover on the homepage and For Tutors, new logo (tick-seal dot on the "j").
- 25 Oct 2026 (Claude Code): homepage and For Tutors rebuilt as feature showcases (contents page,
  chapters with labelled "Example" scenes, finder answer chips); two design critiques and a technical
  audit acted on (branded 404 and error pages, honest seal use); the Supabase client now loads on demand
  (first-load JS ~169 KB gz, was ~225 KB). See CHANGES.md.
- Open ideas, not started: a Jukora design system for Claude Design; Kannada/Hindi voiceover for the
  ads;
  remove `src/lib/pending-database.ts` once Supabase types are regenerated; native proofreading of
  Kannada/Hindi copy; moving off Lovable later (plan in chat: own Supabase + Cloudflare) — only after
  ~50 tutors.
