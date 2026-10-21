# Instant sign-up (no email confirmation)

Teachers create an account on FeeBook with an email and password and start using it right away. They don't need to open their inbox or click a link.

## Changes
- Turn on auto-confirm for new accounts, so sign-up logs the teacher in straight away.
- After "Create account", go straight to onboarding (name + tutor/centre choice). Remove the "Check your email" screen.
- Sign-in stays the same: email and password on the FeeBook website.
- The 7-day free trial still starts the moment the account is created.

## Note
The email is only used as a login ID, so it doesn't have to be a real inbox. Because of that, "forgot password" by email won't work. If a teacher forgets their password, they contact you on WhatsApp.

## Technical details
- Call the auth config tool with `auto_confirm_email: true`. Keep sign-ups enabled and the leaked-password check unchanged.
- In `src/routes/auth.tsx`, after `signUp`, navigate to `/onboarding` when a session comes back. Drop the `sent` state and `emailRedirectTo`.
