---
target: For Tutors page
total_score: 24
max_score: 36
na_heuristics: 7
p0_count: 0
p1_count: 2
target_identity: "file:/Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/for-tutors.tsx"
target_fingerprint: "sha256:dab44b496548709c1664b15b66505891c8076be3e65063fba9b1b78c3faa3475"
target_path: /Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/for-tutors.tsx
timestamp: 2026-10-25T06-34-02Z
slug: src-routes-for-tutors-tsx
---
# Critique: For Tutors `/for-tutors` (src/routes/for-tutors.tsx)

Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

## Design Health Score
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 2 | No position sense on 14k px page; no sticky CTA |
| 2 | Match real world | 3 | Tutor language; "Leads", "Batches" SaaS-ish |
| 3 | User control | 3 | Jump links and FAQ work; no back to top |
| 4 | Consistency | 2 | Seals on made-up numbers; 4.8 stars star vs seal |
| 5 | Error prevention | 3 | |
| 6 | Recognition | 3 | |
| 7 | Flexibility | n/a | Linear persuasion page |
| 8 | Aesthetic/minimal | 2 | ~14,300px mobile, 9,700 desktop |
| 9 | Error recovery | 3 | |
| 10 | Help | 3 | FAQ lacks data-privacy answer |
| Total | | 24/36 | Acceptable (67%) |

## Design specificity
Authored (yellow graph hero with arriving enquiry, listing-vs-page contrast, fee/UPI/receipt scenes), same skeleton as homepage. Detector: 1 advisory (2.6rem hero, for-tutors.tsx:95, pre-existing); in-page 19 (15 nested-cards mostly deliberate scenes, 2 stragglers, 1 gray-on-color passing 5.6:1). Axe 0 violations (113 contrast needs-review on textured backgrounds). No overflow at 375.

## Priority issues
- [P1] Seal on made-up numbers: PhoneMock (for-tutors.tsx:331-346) and ProofPageScene (TutorScenes.tsx:68-80), caption "Worked out from real fee records", no Example sticker on the listing scene, seal on stars. Fix: Example stickers, no seal on stars, reword caption. /impeccable clarify
- [P1] One CTA then ~13,600px with no action. Fix: CTA strip per part or sticky bottom bar. /impeccable layout
- [P2] 13 equal-weight chapters. Fix: two big chapters per part, rest compact. /impeccable distill
- [P2] Part headings barely outrank chapter headings at 375. Fix: divider per part. /impeccable typeset
- [P2] Dark-mode glare: full yellow hero; light periwinkle final band. Fix: deeper dark yuzu; keep final band deep indigo. /impeccable colorize

## Persona red flags
- Jordan: Leads/Batches unexplained; Sign in vs Create page unclear.
- Riley: "4.8 stars from 12 parents" with no reviews yet; "All of Bengaluru" claim.
- Casey: ~17 screens with no reachable action; ghost Sign in at edge.
- Notebook tutor: fee pain starts ~7,300px down; import at ~10,500px; batches/summary read as centre software.

## Minor
Ad heading weight 800 vs 900; privacy hidden in collapsed FAQ; low-contrast FAQ "+".

## Questions
- Is fees ("Stop chasing fees") the stronger front door for a notebook tutor?
- Show the visitor's own empty page instead of Asha Rao?
