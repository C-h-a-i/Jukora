<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Managed Google sign-in uses the generated Lovable helper and returns to public `/auth`; verified sessions enter `/home`, where existing profile completion sends new teachers to onboarding. This keeps OAuth outside the protected gate and reuses teacher profiles.
- Fee/overdue/after-reminder math lives in `src/lib/fees.ts`; plan access math in `src/lib/subscription.ts` — both covered by `src/test/rules.test.ts`, keep UI free of these rules.
- Read-only after plan end is enforced in the database via `can_write()` in RLS insert/update/delete policies, so the UI guard is only a convenience.
- Subscription changes go only through the `submit_subscription_payment` / `review_subscription_payment` security-definer functions (admin checked via `has_role`); users have no direct write access to subscriptions.
- Billing is a switch: `app_settings.billing_enabled` (off = Jukora is free; no row = off). `can_write()` is true for everyone while it's off. Only the admin-only `set_billing()` changes it (and starts trials); the app reads `billing_status()` via `src/lib/billing.ts` and `getAccess(sub, now, billing)` returns mode "free".
- Links that leave the app (share links, posters/QR codes, pay links, review links) always use `SITE_URL`, never `window.location.origin`.
- All signed-in data loads through one `useAppData()` query (key `["app"]`); mutations call `useRefresh()` afterwards.
- Payment details (UPI ID, QR URL, support contact) live in `src/lib/config.ts`.
- Older dues (`arrearsBefore`) count only from the month a student was added to Jukora, so untracked history never shows up as dues.
- `/p/$tutorId` is the public parent pay page; it reads only name + UPI ID via the `get_pay_info` security-definer function. Links carry just amount and note.
- Tutor public-page records reference public.profiles; anonymous readers use get_public_profile rather than direct table access to keep drafts private.
- Pending migration contracts live in a separate typed client adapter that reuses the generated client; never edit generated schema types or treat contracts as proof a migration is installed.
- "Areas" are stored in the `societies` table/list (kind "society" in code and URLs params). UI says "Area"; public SEO URLs use `/tutors/area/...`. `src/lib/areas.ts` is the source of `drizzle/seed/0031_areas.sql`.
- Route files export only `Route`: screens live in `src/components/` (e.g. `AuthPage`). Extra exports from a route file break TanStack code splitting and caused a crash on the `/home` → `/auth` redirect.
- Brand is **Jukora** (jukora.in). The logo is the lowercase wordmark whose "j" dot is the vermilion seal with a tick; it is vector data in `src/lib/logo.ts`, drawn by `<Logo />` in `src/components/Brand.tsx` and by `brand()` in `src/lib/poster.ts` (Path2D). Icons/favicon/OG image in `public/` are rendered from the same shapes. `<Seal />` is the verified-proof stamp; the vermilion `seal` colour is only for the seal/logo dot. Keep internal storage keys (`feebook-*`) as they are.

## Speed rules
- Fonts are self-hosted in `public/fonts` with `@font-face` in `src/fonts.css` (Latin subsets of the Zen fonts, plus tiny files for 塾 and １２３ only). Don't add Google Fonts links back: the Japanese stylesheet alone was 171 KB. If a new Japanese character is used, add its Fontsource chunk with a narrow `unicode-range`.
- Noto Kannada/Devanagari are only in the font stack on Kannada/Hindi pages (`:root:lang(kn|hi)` in styles.css).
- Kannada and Hindi text live in `src/lib/i18n-kn.ts` and `src/lib/i18n-hi.ts` and load on demand (`loadLang`). Read text through `useT()`/`getT()`; `DICT.kn`/`DICT.hi` are undefined until loaded. Server `head()` uses `DICT.en` only.
- Server loaders must not wait long on the database for non-essential data: use `fetchBillingEnabledQuick()` (300 ms cap) in loaders.
- The homepage and For Tutors ads (`src/components/AdVideo.tsx`) use `public/ads/jukora-{parents,tutors}-{169,45}.mp4` (+ `.jpg` posters, `.vtt` captions). Only the size for the current screen is fetched, and only when the video is near the screen; keep it that way (no `preload="auto"`, no autoplay outside the viewport).
