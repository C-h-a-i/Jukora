---
target: parent homepage
total_score: 24
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 3
target_identity: "file:/Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/index.tsx"
target_fingerprint: "sha256:e33c8e09095d9b312d96da14531c3c43e813464aab989b4c15b68ddf733036e6"
target_path: /Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/index.tsx
timestamp: 2026-10-25T09-00-25Z
slug: src-routes-index-tsx
---
# Critique run 2: parent homepage `/` (src/routes/index.tsx)
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

## Scores: 24/32 (75%, Good); n/a: 7, 10
1 Status 3 (card top scrolls off after auto-advance) · 2 Real world 3 (overpromise) · 3 Control 3 · 4 Consistency 3 (desktop-only header links; tab role without panel) · 5 Prevention 3 (English-letters subject) · 6 Recognition 4 (answer chips) · 8 Minimal 3 (contents/video/chapters repeat) · 9 Recovery 2 (empty results, slug chip)

## Evidence
Detector: 0 source findings; in-page 11 nested-cards (mock UI), grid banner. Axe 0 violations. 375 width ok; height 6,453px (was 8,337).

## Priority issues
- [P1] Hero promise vs empty result (A rated P0); results chip shows slug. Fix: soften heroSub, frame request as expected path, show place name. /impeccable clarify, /impeccable harden
- [P1] Finder doesn't follow itself on phones; focus lost. Fix: scroll card into view, focus step h2, aria-live step. /impeccable harden
- [P1] Step 3 has 15 subjects. Fix: 6 class-relevant + More. /impeccable distill
- [P2] Contents + video + chapters tell the same 5 features. Fix: drop homepage contents or move video; mid-page "Start the 5 questions". /impeccable layout
- [P2] Desktop finder half empty at step 1 (lg:min-h-[32rem]). /impeccable layout

## Personas
Jordan: Skip looks like fine print. Riley: Kannada subject text, slug chip, tab role. Casey: step header scrolls away; dropdown under keyboard. WhatsApp parent: no tutor-name search; Kannada placeholder truncated; English video.

## Minor
Contents sub breaks "nothing to / pay."; dashed border hidden; 14px seal reads as checkbox.
