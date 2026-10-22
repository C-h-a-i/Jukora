# Jukora bold redesign: "Tokyo study notebook"

Visual changes only, in 6 stages. I stop after each stage so you can check the preview.

## Stage 1 — Foundations (shown on the homepage)
- New colour set from the brief (ink, paper, ai indigo, vermilion seal-only, yuzu, matcha, asagi, sakura, kuri, fuji), with darker text shades so every pairing passes AA contrast.
- One subject colour map (Maths yellow, Science green, English blue, languages pink, Social chestnut, Computer indigo, all subjects ink). Subject name always shown with the colour.
- Restyled buttons, chips, inputs, cards: thick ink outline, solid offset "sticker" shadow, press-lift motion.
- Patterns as CSS only: washi-tape strips, notebook margins, graph-paper grid, outlined big numerals, decorative kanji (hidden from screen readers).
- Heavier, bigger headings; extra line height kept for Kannada/Hindi.

## Stage 2 — Parent homepage
Colour-blocked "notebook cover" hero with the 塾 seal stamping once, the tutor finder as the main element, How it works with big outlined 1-2-3, trust points as stickers.

## Stage 3 — Results, area/school pages, tutor page
Subject colours on tutor cards, vermilion seal only on verified proof, tutor page header in the tutor's main subject colour.

## Stage 4 — For tutors and sign-in
High-energy colour blocks selling "Get more students. Free."

## Stage 5 — Signed-in app
Home, Enquiries, Fees, Students, Settings, Profile: same look but calmer; subject colours on student lists.

## Stage 6 — Posters, link-preview image, app icons
Match the new identity.

## Rules kept throughout
- No changes to logic, data, routes, database or migration files; no feature, button, section or translation removed.
- Any new text added in English, Kannada and Hindi.
- AA contrast, visible focus, 44px taps, one h1 per page, works at 390px with no sideways scroll, reduced-motion respected.
- No heavy libraries or big images.

## Technical details
- Tokens and `@utility` patterns in `src/styles.css`; subject map in `src/lib/subject-colors.ts` with a small test.
- Variants added to shadcn `button`, `badge`, `input`, plus `Card` in `AppShell`.
- Route files keep exporting only `Route`.
