---
target: parent homepage
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 2
target_identity: "file:/Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/index.tsx"
target_fingerprint: "sha256:c7b7aa15bf1335c6a262c0c0b14732cb3d89356aaa18c41f5c42d3d66588db43"
target_path: /Users/chaitanyaassudani/Documents/GitHub/feebook-tutor/src/routes/index.tsx
timestamp: 2026-10-25T06-34-02Z
slug: src-routes-index-tsx
---
# Critique: parent homepage `/` (src/routes/index.tsx)

Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

## Design Health Score
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 3 | Step dots clear; picked answers never shown again |
| 2 | Match real world | 3 | Indian classes, ₹ bands; "perfect tutor" generic |
| 3 | User control | 3 | Back/Skip work; tap auto-advances so a mis-tap jumps |
| 4 | Consistency | 2 | Only yellow button is the tutor CTA; extra yellow on mute and Shortlisted |
| 5 | Error prevention | 3 | Auto-advance risk |
| 6 | Recognition | 3 | Must remember chosen school by step 5 |
| 7 | Flexibility | n/a | One-time persuasion flow |
| 8 | Aesthetic/minimal | 2 | ~8,300px on mobile; contents and How it works repeat |
| 9 | Error recovery | 3 | Place search offers use-typed |
| 10 | Help | n/a | Self-explanatory page |
| Total | | 22/32 | Acceptable (69%) |

## Design specificity
Authored (notebook cover, seal stamp, taped finder, Example stickers), on a standard SaaS skeleton shared with For Tutors. Detector: 0 source findings; in-page 14 (12 nested-cards, mostly deliberate scenes; real ones: finder in hero, request form fields, "Request sent!" note; 1 straggler "pay."). Axe 0 violations (1 needs-review aria-label on div, index.tsx:295). No overflow at 375.

## Priority issues
- [P1] Ending points the wrong way: parent "Start now" indigo (index.tsx:209) vs tutor "Get more students" the only yellow (index.tsx:222). Fix: yellow Start now, quiet tutor band. /impeccable polish
- [P1] Too long: ~8.3k px after the hero. Fix: drop How it works, fold near/language into trust list, keep 4 chapters. /impeccable distill
- [P2] Finder forgets picks; card height jumps at desktop; KG label wraps. Fix: answer chips, min-height, short labels. /impeccable clarify
- [P3] Stray yellow (mute, Shortlisted) and １２３ digits (index.tsx:192). /impeccable polish

## Persona red flags
- Jordan: 7 contents links before results; "School | Area" ambiguous.
- Riley: example 5-star review the product lacks; unmatched "Another subject" fails silently.
- Casey: mis-tap needs top-left Back; no recap before Show tutors; tall video.
- WhatsApp-group parent: no search by tutor name.

## Minor
No For tutors / Sign in link in home header; PlacePicker popover thin grey border; dashed "I'd rather not say" weak; 塾 remains only on t.$slug.tsx:138.

## Questions
- Should everything below the hero be one results scene plus the close?
- Is "perfect tutor" the parent's word, or "a tutor near NPS who already teaches Class 8"?
