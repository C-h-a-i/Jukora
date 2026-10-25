---
name: Jukora
description: Bengaluru tutor finder and fee tracker, drawn as an after-school study notebook.
colors:
  paper: "oklch(0.97 0.008 90)"
  washi: "oklch(0.975 0.01 85)"
  card: "oklch(1 0 0)"
  ink: "oklch(0.2 0.03 270)"
  muted-ink: "oklch(0.42 0.03 270)"
  secondary: "oklch(0.94 0.01 90)"
  border: "oklch(0.895 0.014 272)"
  ai: "oklch(0.38 0.13 270)"
  ai-soft: "oklch(0.93 0.035 270)"
  on-ai: "oklch(0.99 0.005 90)"
  yuzu: "oklch(0.86 0.16 85)"
  yuzu-soft: "oklch(0.96 0.06 95)"
  shu-seal: "oklch(0.58 0.2 33)"
  on-seal: "oklch(0.99 0.005 60)"
  matcha: "oklch(0.47 0.11 145)"
  matcha-soft: "oklch(0.945 0.035 135)"
  sakura-soft: "oklch(0.955 0.025 0)"
  asagi-soft: "oklch(0.94 0.03 200)"
  whatsapp: "oklch(0.52 0.14 150)"
  warning-soft: "oklch(0.95 0.05 85)"
  warning-ink: "oklch(0.32 0.07 60)"
  destructive: "oklch(0.53 0.2 25)"
  yuzu-block: "oklch(0.86 0.16 85)"
  matcha-block: "oklch(0.7 0.14 150)"
  asagi-block: "oklch(0.7 0.11 225)"
  sakura-block: "oklch(0.78 0.13 0)"
  kuri-block: "oklch(0.47 0.07 50)"
  ai-block: "oklch(0.38 0.13 270)"
  fuji-block: "oklch(0.5 0.18 290)"
typography:
  display:
    fontFamily: "Zen Maru Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 900
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Zen Maru Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Zen Maru Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Zen Kaku Gothic New, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Zen Kaku Gothic New, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Zen Kaku Gothic New, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.43
  numeral:
    fontFamily: "Zen Maru Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 900
    lineHeight: 1
rounded:
  sm: "12px"
  md: "14px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "28px"
  full: "9999px"
spacing:
  page-gutter: "16px"
  card-padding: "16px"
  card-padding-lg: "28px"
  stack-sm: "8px"
  stack-md: "16px"
  section: "56px"
  tap: "44px"
components:
  button-primary:
    backgroundColor: "{colors.ai}"
    textColor: "{colors.on-ai}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-accent:
    backgroundColor: "{colors.yuzu}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.card}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-outline-hover:
    backgroundColor: "{colors.yuzu-soft}"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "4px 12px"
    height: "44px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  chip-selected:
    backgroundColor: "{colors.ai}"
    textColor: "{colors.on-ai}"
  card-sticker:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.card-padding}"
  seal:
    backgroundColor: "{colors.shu-seal}"
    textColor: "{colors.on-seal}"
    rounded: "5px"
    size: "20px"
  subject-badge:
    backgroundColor: "{colors.yuzu-block}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
---

# Design System: Jukora

## Overview

**Creative North Star: "The Study Notebook"**

Jukora looks like the desk of an after-school study room. Paper is the ground. Sumi ink draws every edge. Ai indigo carries the brand. Yuzu yellow marks the one thing to tap. A vermilion stamp marks only what fee records prove. Surfaces read as printed stickers and index cards stuck into a notebook: a thick ink outline, a hard offset shadow with no blur, and a slight hand-placed tilt here and there. Ruled lines, graph-paper grids and washi tape provide texture, always faint and always behind the content.

The system is bold but simple. One loud block per screen (the indigo hero, the yellow For Tutors hero, the indigo CTA band) sits among calm paper and white cards. The parent and tutor surfaces share the vocabulary, and app screens (fees, students, enquiries) use the same outlined cards at a calmer density. Type is rounded and friendly in headings and plain and square in reading text, so the same voice holds in English, Kannada and Hindi.

Dark mode is the "night study room": a sumi-ink desk, paper-white outlines, the same dyes a little brighter, and sticker shadows that become translucent black instead of ink.

**Key Characteristics:**
- 2px ink outlines plus a solid, unblurred offset shadow (3px or 5px) on every interactive or featured surface.
- Paper background (warm off-white) with white cards; colour comes in flat blocks, never gradients on content.
- Rounded Zen Maru Gothic headings at weight 900; Zen Kaku Gothic New for reading text.
- One yellow call to action per view; indigo for brand and primary actions.
- The vermilion seal appears only on proof from fee records and in the logo dot.
- Subjects keep one "line colour" everywhere, like metro lines, and always appear with their name.

## Colors

A paper-and-ink palette with indigo as the brand dye, citrus yellow as the one bright call, and vermilion held back for the seal. Values are OKLCH in `src/styles.css`; the frontmatter is light mode, and every token has a dark-mode counterpart under `.dark`.

### Primary
- **Ai Indigo** (`ai`): the brand colour. Primary buttons, the homepage hero block, the wordmark, links, selected chips, progress dots, active nav labels. **Ai Soft** (`ai-soft`) tints info banners.

### Secondary
- **Yuzu** (`yuzu`): the single bright call to action (on the homepage, the parent close "Start now"; the tutor link below it is a quiet dashed card) ("Create your free page", the CTA button on the indigo band), the selected School/Area tab, the active bottom-nav pill, the left margin stripe on the hero. Always carries ink text. **Yuzu Soft** (`yuzu-soft`) is the outline-button hover and the first "how it works" card.

### Tertiary
- **Shu Seal** (`shu-seal`): vermilion, deepened slightly so white text passes AA. Used only for `<Seal />`, the logo's j-dot and the homepage stamp moment.

### Neutral
- **Paper** (`paper`): page background. **Washi** (`washi`) is the textured variant behind marketing pages.
- **Card White** (`card`): cards, inputs, outline buttons, popovers.
- **Sumi Ink** (`ink`): body text, every outline and the sticker shadow.
- **Muted Ink** (`muted-ink`): secondary text, help lines, placeholders.
- **Secondary Paper** (`secondary`) and **Border** (`border`): quiet fills, inactive progress dots, hairline dividers on shadcn primitives.

### Status and service
- **Matcha** (`matcha`, `matcha-soft`): paid, done, success.
- **Warning** (`warning-soft` with `warning-ink`): due soon, plan banners.
- **Destructive** (`destructive`): errors and delete.
- **WhatsApp Green** (`whatsapp`): only on buttons that open WhatsApp; white text at 5:1.

### Subject line colours
Solid blocks with fixed text colours: **yuzu, matcha, asagi, sakura** carry ink text; **kuri, ai, fuji** carry paper text; **ink** for "all subjects". The mapping lives in `src/lib/subject-colors.ts` (maths/commerce yuzu, sciences matcha, English asagi, languages sakura, social science kuri, computer science ai, anything else fuji). Each dye also has a strong tone and a `-soft` tint (`--asagi`, `--asagi-soft`, and so on) for text and section backgrounds.

The For Tutors hero block uses `yuzu-hero`: full yuzu in light mode, a deeper yuzu (`oklch(0.7 0.12 80)`) in dark mode so it doesn't glare.

### Named Rules
**The Seal Is Proof Rule.** Vermilion appears only on the seal and the logo dot. If a number did not come from fee records, it gets no seal and no vermilion.

**The One Yuzu Rule.** One yellow call to action per view. A second yellow element must be a state (selected tab, active nav), never a competing button.

**The Name Beside the Colour Rule.** A subject colour never appears without its subject name. Colour helps scanning; it never carries meaning alone.

## Typography

**Display Font:** Zen Maru Gothic (500, 700, 900), with ui-sans-serif and system-ui fallback.
**Body Font:** Zen Kaku Gothic New (400, 500, 700), with ui-sans-serif and system-ui fallback.

**Character:** A rounded gothic for headings and its square sibling for reading, so headings feel warm and hand-friendly while text stays plain. Both are self-hosted Latin subsets (`src/fonts.css`); on Kannada and Hindi pages Noto Sans Kannada / Devanagari join the stack and line height rises to 1.6.

### Hierarchy
- **Display** (900, 2.1rem on phones, 3rem from `sm`, line-height 1.08): the one h1 on marketing pages, balanced, centred inside the hero card. Kannada uses line-height 1.4, Hindi 1.3.
- **Headline** (900, 1.875rem): section titles ("How it works", "See Jukora in 30 seconds"). App screen titles in the sticky header use 1.5rem at 900.
- **Title** (700, 1.25rem to 1.5rem): finder step questions, card headings.
- **Body** (400, 1rem, max about 36rem in hero copy): descriptions and paragraphs. Inputs stay at 16px on phones so iOS does not zoom.
- **Body Small** (400, 0.875rem, muted ink): card descriptions, help text. The most-used size in the app.
- **Label** (700, 0.875rem): buttons, chips, tabs. Bottom-nav labels are 0.75rem.
- **Numeral** (900, 3.75rem, outlined with a 2px ink stroke, transparent fill): step numbers only.

### Named Rules
**The Weight Contrast Rule.** Headings sit at 900 and body at 400. Avoid the middle weights for hierarchy; use size and weight jumps, not 500 versus 600.

**The Script Room Rule.** Any fixed line-height on a heading needs a `:lang(kn)` and `:lang(hi)` override; Kannada and Devanagari clip without it.

## Layout

Mobile first at 390 px. Marketing pages (homepage, For Tutors) sit in a 72rem (`max-w-6xl`) column with a 16px gutter (12px around the hero); on wide screens the homepage hero splits into the title card with its trust list on the left and the finder on the right. App screens use a 36rem (`max-w-xl`) column with a sticky header (2px ink bottom rule) and a fixed five-tab bottom nav (2px ink top rule), leaving 96px of bottom padding for it.

Rhythm is a 4px grid. Cards pad 16px (20 to 28px for the featured finder card). Sections on marketing pages are separated by 64 to 96px and feature chapters by 80 to 128px; items inside a section by 16 to 20px. Grids collapse to one column on phones and go to three columns from `sm` (640px) for steps and proof cards. Every tap target is at least 44px (`--tap`, the `tap` utility, `h-11` buttons).

## Elevation & Depth

Depth is printed, not lit. Featured and interactive surfaces get a solid offset shadow in ink with no blur, so they read as stickers lifted off the page. Interaction moves the sticker: hover nudges it up-left and grows the shadow; press pushes it into the page and removes the shadow. Soft blurred shadows exist as tokens (`shadow-soft`, `shadow-lift`) but are legacy and nearly unused.

### Shadow Vocabulary
- **Sticker** (`box-shadow: 3px 3px 0 var(--ink)`): buttons, chips, cards, inputs on focus.
- **Sticker Large** (`box-shadow: 5px 5px 0 var(--ink)`): hero blocks, the finder card, the CTA band.
- **App Card** (`box-shadow: 2px 2px 0 var(--ink)`): the quieter card inside the signed-in app.
- **Press hover** (`4px 4px 0 var(--ink)`, translate -1px) and **press active** (`0 0 0`, translate 3px): the `press` utility.
- In dark mode the sticker shadows become `oklch(0 0 0 / 0.55)`.

### Named Rules
**The No Blur Rule.** Shadows are hard offsets in ink. If a shadow has a blur radius, it does not belong to this system.

## Shapes

Generous, soft corners on a 16px base radius: 20px for buttons and inputs, 24px for cards, 28px for hero blocks and the CTA band, full pills for chips, badges and the language switcher. The seal is the exception: a small rounded square (about 5px corners) tilted -6deg, like a hand-pressed stamp. Borders are 2px ink on anything that matters; hairline `border` grey is only for shadcn internals. A few cards tilt by 0.5 to 1 degree (proof cards under washi tape), and tilts are removed under reduced motion.

Notebook textures sit behind content at low opacity: `bg-washi` (paper fibre noise), `bg-ruled` (ruled lines fading downward, hero card), `bg-grid` (graph paper, ad video frame), `bg-seigaiha` (waves, CTA band), `card-index` (a margin rule on index cards) and `washi-tape` (a strip of yellow tape over a card's top edge).

## Components

### Buttons
Chunky printed stickers that press flat.
- **Shape:** gently rounded (20px), 44px tall (48px for `lg`, 56px for the finder's final action), bold 14px label.
- **Primary:** Ai Indigo with paper text, 2px ink outline and sticker shadow.
- **Accent:** Yuzu with ink text; the one CTA per view.
- **WhatsApp:** WhatsApp green with white text, for anything that opens WhatsApp.
- **Outline:** white with ink text; hover fills Yuzu Soft.
- **Hover / Focus:** `press` lift and push; focus shows a 2px ring in the ring colour, offset 2px.
- **Secondary / Ghost / Link:** secondary has a light 2px ink/20 border and no shadow; ghost is text only; link is indigo with an underline on hover.

### Chips
- **Style:** full pill, 44px tall, 2px ink outline, sticker shadow, bold 14px.
- **State:** unselected white; selected Ai Indigo with paper text. Used for budget, mode, class and subject picks in the finder. Subject chips lead with a 12px dot in the subject's line colour.

### Cards / Containers
- **Corner Style:** 24px (cards), 28px (featured blocks).
- **Background:** white, or a dye `-soft` tint for themed sets (how-it-works uses yuzu, matcha, sakura soft).
- **Shadow Strategy:** sticker (3px) or sticker large (5px) on marketing; 2px app card in the signed-in app.
- **Border:** 2px ink.
- **Internal Padding:** 16px; 20 to 28px for the finder card.

### Inputs / Fields
- **Style:** white, 2px ink outline, 20px corners, 44px tall, 16px text on phones.
- **Focus:** gains the sticker shadow plus a soft 2px ring at 40% ring colour.
- **Error / Disabled:** form errors are a 14px medium line in destructive red with `role="alert"`, below the form; disabled at 50% opacity.

### Navigation
- **Site header:** logo left; language switcher (EN / ಕನ್ನಡ / हिन्दी, pill segmented control with an indigo active pill) and theme toggle right, all 44px.
- **App header:** sticky, paper at 95% with blur, 2px ink bottom rule, 900-weight title.
- **Bottom nav (app):** fixed, white, 2px ink top rule, five equal tabs with 20px icons and 12px labels. Active tab turns indigo and bold, and its icon sits in a yuzu pill.

### The Seal (signature)
A vermilion rounded square with a white tick, tilted -6deg, 20px (14px small). It stamps verified lines on tutor pages ("Teaches 4 students from NPS"). On the homepage a 56px seal presses onto the hero card once (`animate-stamp`, 520ms, 350ms delay), the single orchestrated motion on the site.

### Contents Page (signature)
The marketing pages open their feature list as a notebook contents page: a white sticker card with the sakura `card-index` margin rule, one ruled line per feature, each line a link to its chapter. Each line carries a small vertical index tab in a dye (one per line on the homepage, one per group on For Tutors, also on the group headings); chapters themselves carry no tab; hovering or focusing a line swipes a yuzu highlighter across the label (`highlighter` utility, 320ms ease-out). For Tutors groups lines under three headings (Get students in yuzu, Get paid on time in asagi, Run your tuition in matcha).

### Chapter
One feature per chapter: a 900-weight heading, a muted lead and up to three bold points with matcha check discs, beside a product scene. Sides alternate on wide screens; scenes tilt ±0.7deg and every other one wears washi tape. Once per page a chapter sits on a flat band of ruled paper (`spread`: ink rules top and bottom, no corners or shadow) to break the rhythm. `stack` puts text above the scene for chapters shown side by side. `compact` marks a lighter feature: smaller title, shown two or three across on wider screens, and as text only on phones so long pages stay short.

### Part Divider (For Tutors)
Each group of chapters opens like a notebook divider page: a wide dye tab (yuzu, asagi, matcha) matching its contents group, a 900-weight title at 3 to 3.75rem, and a short lead. Chapter titles under a part step down to 1.5 to 1.875rem. Every part closes with the yellow sign-up button and its note, so a tutor convinced halfway down has somewhere to tap.

### Scene
A tinted sticker frame (24px corners, 5px sticker shadow) holding a working-looking piece of the product: a result card, compare table, inbox, fee list, reminder, receipt. Text comes from the app's own strings and message builders; names and numbers are made up, so the frame carries a white "Example" sticker on its top edge. Scenes with nothing made up drop the sticker.

### WhatsApp Bubble
A message as WhatsApp shows it: 16px corners with one sharp corner on the sender's side, matcha-soft for sent and white for received, 2px ink outline, sticker shadow, time in the corner. Used for enquiries, reminders, receipts and review invites, always on a graph-paper chat ground.

### Subject Badge
Full pill, 2px ink outline, bold 12px, filled with the subject's line-colour block and its fixed text colour. Always shows the subject name.

### Proof Card
White sticker card with washi tape across the top, slightly tilted, a seal or indigo icon on the left, a bold title and muted description.

## Do's and Don'ts

### Do:
- **Do** outline interactive and featured surfaces with 2px ink and give them a hard offset shadow (3px, or 5px for hero blocks).
- **Do** keep one Yuzu call to action per view, and use Ai Indigo for every other primary action.
- **Do** stamp the seal only on numbers computed from fee records.
- **Do** keep tap targets at 44px or more and inputs at 16px text on phones.
- **Do** pair every subject colour with its subject name, using the block classes from `src/lib/subject-colors.ts`.
- **Do** add `:lang(kn)` and `:lang(hi)` line-height overrides to tight headings.
- **Do** define colours as OKLCH tokens in `src/styles.css` with a `.dark` counterpart, and check AA in both themes.
- **Do** keep textures (ruled, grid, washi, seigaiha) faint and behind content.

### Don't:
- **Don't** use vermilion for anything except the seal and the logo dot: not for errors, badges or highlights.
- **Don't** use blurred drop shadows or gradients on content surfaces.
- **Don't** add new 塾 watermarks or other Japanese characters. The existing ones (homepage hero, For Tutors hero, tutor page header) are retiring.
- **Don't** use the unused legacy patterns `bg-asanoha` and `divider-brush`, or the blurred `shadow-soft` / `shadow-lift`, in new work.
- **Don't** show a subject colour without its name, or rely on colour alone for status.
- **Don't** put fake tutors, counts or reviews into designs as if real; empty states stay honest.
- **Don't** add motion beyond press feedback, the contents highlighter swipe and one entrance moment per page (the homepage stamp, the For Tutors enquiry bubble); everything must stop under reduced motion.
