---
target: For Tutors page
total_score: 20
max_score: 28
na_heuristics: 5,7,9
p0_count: 0
p1_count: 3
target_identity: "file:/Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/for-tutors.tsx"
target_fingerprint: "sha256:86d29326074ab92e0cf8f3a0060374b926a9557fdec2731adfd6e03a0187abd9"
target_path: /Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/for-tutors.tsx
timestamp: 2026-10-25T09-00-25Z
slug: src-routes-for-tutors-tsx
---
# Critique run 2: For Tutors `/for-tutors` (src/routes/for-tutors.tsx)
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

## Scores: 20/28 (71%, Good); n/a: 5, 7, 9
1 Status 3 · 2 Real world 4 · 3 Control 3 (no back to contents) · 4 Consistency 2 (part h2 48px > h1 41.6px on phones; indigo vs yuzu CTA; text-only compact chapters) · 6 Recognition 3 · 8 Minimal 2 (~15 phone screens) · 10 Help 3 (FAQ at bottom)

## Evidence
Detector: 1 advisory (2.6rem, for-tutors.tsx:95); in-page 15 nested-cards (mock UI), 7 gray-on-color all 6.2-6.7:1, grid banner. Axe 0 violations, 121 incomplete contrast on textures. 375 width ok; height 12,058px (was 14,259).

## Priority issues
- [P1] Long; back third text-only on phones. Fix: "Also in this part" compact list; phone contents = 3 headings. /impeccable distill, /impeccable adapt
- [P1] Part h2 outranks h1 on phones. Fix: text-4xl sm:text-6xl or h1 3rem. /impeccable typeset
- [P1] Objections answered only in bottom FAQ. Fix: reassurance row under hero CTA. /impeccable clarify
- [P2] Same CTA five times, colour changes. Fix: part-specific notes; consistent colour or drop Part 3 CTA. /impeccable clarify
- [P2] Dark hero muddy; enquiry bubble covers "Enquire on WhatsApp" on desktop. /impeccable polish

## Personas
Jordan: Google sign-in unstated; CTA colour shifts. Riley: "All of Bengaluru", "12 parents" imply volume. Casey: next CTA ~6 screens down. Notebook tutor: fees start ~7 screens in; paste-from-Excel doesn't fit; English video.

## Minor
Sticky highlighter on touch; Kannada Sign in crowds toggle; "already searching" unproven.
