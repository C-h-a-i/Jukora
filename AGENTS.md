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
- Fee/overdue/after-reminder math lives in `src/lib/fees.ts`; plan access math in `src/lib/subscription.ts` — both covered by `src/test/rules.test.ts`, keep UI free of these rules.
- Read-only after plan end is enforced in the database via `can_write()` in RLS insert/update/delete policies, so the UI guard is only a convenience.
- Subscription changes go only through the `submit_subscription_payment` / `review_subscription_payment` security-definer functions (admin checked via `has_role`); users have no direct write access to subscriptions.
- All signed-in data loads through one `useAppData()` query (key `["app"]`); mutations call `useRefresh()` afterwards.
- Payment details (UPI ID, QR URL, support contact) live in `src/lib/config.ts`.
- Older dues (`arrearsBefore`) count only from the month a student was added to FeeBook, so untracked history never shows up as dues.
- `/p/$tutorId` is the public parent pay page; it reads only name + UPI ID via the `get_pay_info` security-definer function. Links carry just amount and note.
- Tutor public-page records reference public.profiles; anonymous readers use get_public_profile rather than direct table access to keep drafts private.
- Pending migration contracts live in a separate typed client adapter that reuses the generated client; never edit generated schema types or treat contracts as proof a migration is installed.
