# FeeBook — Build Plan

Mobile-first fee collection app for Indian tuition teachers. Simple English, rupee formatting everywhere, nothing beyond the listed features.

## Visual direction
Warm, friendly, trustworthy: cream background, deep teal primary, marigold accent for "pending/overdue", soft rounded cards, large tap targets. Fonts: Sora (headings) + Manrope (body). Bottom tab bar on phones (Home, Students, Remind, Settings).

## Pages
1. **Landing (/)** — headline "Stop chasing fees. Get paid on time.", what it does, two sections (Independent tutors / Tuition centres), pricing card (₹199/month, 7 days free, no card, cancel anytime), value line, "Start free trial" buttons.
2. **Sign up / Log in (/auth)** — email + password.
3. **Onboarding** — your name (used in WhatsApp messages) + "I'm an independent tutor" / "I run a tuition centre". Changeable later in Settings.
4. **Home dashboard** — month switcher; Expected / Collected / Pending; "Collected after reminders this month: ₹X"; unpaid list sorted by most overdue (grouped by batch for centres) with Send reminder and Mark paid buttons.
5. **Students** — search, filter (batch, subject, active/inactive), add/edit form, deactivate. Batch field hidden for tutors unless they turn batches on in Settings.
6. **Student detail** — month-by-month fees, partial payments, reminder history.
7. **Mark payment** — amount, date, mode (Cash/UPI/Other); then "Send receipt" via WhatsApp.
8. **Remind all pending** — one student at a time: Send on WhatsApp, then Next / Skip.
9. **Summary** — monthly: collected, reminders sent, collected after reminders; lifetime "FeeBook has helped you collect ₹X".
10. **Settings** — profile, tutor/centre type, batches (manage), plan status, paid-until date, Renew button, log out.
11. **Paywall** — "Continue for ₹199/month" with personal value stats.
12. **Payment** — your UPI QR image, UPI ID, ₹199, steps, UTR field, optional screenshot.
13. **Admin** — only your account: pending payments (name, email, UTR, screenshot, date) with Approve (30 days from approval) / Reject (back to paywall with "contact support" message).

## Rules
- Trial: 7 days from signup, full access. Banner shows days left; stronger reminder when 2 days remain.
- Expired / rejected: can view everything, cannot add or edit (blocked on the server too, not only hidden buttons).
- Payment submitted: status "pending", full access for 48 hours.
- Active: 30 days from approval; renewal banner 3 days before end.
- Fee status per student/month: paid if total payments ≥ fee, partial if some, unpaid otherwise. Overdue days counted from the due day (default 5th). Only active students who joined on or before that month count.
- "Collected after reminders": payments dated within 7 days after a reminder for that student and month.
- WhatsApp: wa.me/91XXXXXXXXXX with the exact reminder text you gave; receipt lists student, month, amount, date, mode, tutor name. Each reminder tap is logged with time.
- Phone numbers must be 10 digits starting 6–9.

## Technical details
- Lovable Cloud: auth (email/password), database, storage (private buckets for payment screenshots; public asset for QR).
- Tables: profiles (name, user type, batches enabled), user_roles (admin), batches, students, payments, reminders, subscriptions (status, trial_ends_at, paid_until, pending_until), subscription_payments (UTR, screenshot, status, reviewed_at). RLS on every table scoped to auth.uid(); admin access via has_role().
- Write access enforced in the database with a `can_write()` function checked in insert/update policies, so expired users are truly read-only.
- Approve/Reject via server functions that verify admin role first.
- Signup trigger creates profile + trial subscription.
- Tests for fee status, overdue sorting, after-reminder window, and subscription access rules.

## Needed from you
- Your UPI QR image and UPI ID.
- The email of your admin account (I'll grant admin to it once you sign up).
- Support contact (WhatsApp number or email) for the reject message.
I'll use placeholders until you provide these.
