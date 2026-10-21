# FeeBook Tutor

Build a mobile-first web app called "FeeBook" that helps tuition teachers in India collect fees on time. It serves two kinds of users: independent home tutors (teaching a handful of students, often with different fees per student) and small tuition centres (with batches). Most users are non-technical and use their phones, so design for small screens first, keep it clean, friendly, and fast, and use simple English.

1. Landing page (public)
- Headline: "Stop chasing fees. Get paid on time."
- Short explanation of what FeeBook does, with sections for independent tutors and tuition centres.
- Pricing: ₹199/month, first 7 days free, no card needed to start, cancel anytime.
- Value line: "Recover just one late fee and FeeBook pays for itself for months."
- Clear "Start free trial" button.

2. Sign up and onboarding
- Email and password login.
- During onboarding, ask: "I'm an independent tutor" or "I run a tuition centre".
- Independent tutors: batches are optional and hidden by default; students can be added directly.
- Tuition centres: batches are shown and used for grouping.
- Each user sees only their own data. Enforce row-level security on every table.

3. Students
- Fields: student name, parent name, parent WhatsApp number (10-digit Indian), subject(s), batch (optional), monthly fee in rupees (can differ per student), fee due day of month (default 5th), joining date, active/inactive.
- Add, edit, search, filter, and deactivate students.

4. Fee tracking
- For each student and month, mark as paid with amount, date, and payment mode (Cash / UPI / Other). Support partial payments.
- Home dashboard for the current month: expected, collected, pending, and a list of unpaid students sorted by how overdue they are (grouped by batch if batches are used).
- Month switcher to view history.

5. WhatsApp reminders and receipts (no paid API; use wa.me links with +91)
- "Send reminder" button next to each unpaid student opens WhatsApp with a polite prefilled message: "Namaste [parent name], this is a gentle reminder that [student name]'s tuition fee of ₹[amount] for [month] is pending. Kindly pay at your convenience. Thank you! – [tutor name]"
- A "Remind all pending" screen that lists unpaid students one after another, so the user can tap through and send each reminder quickly.
- When a payment is marked, offer "Send receipt" which opens WhatsApp with a neat receipt message: student name, month, amount, date, payment mode, and tutor name.
- Track which reminders were sent and when.

6. Value tracking (important: this justifies the price)
- On the dashboard, show "Collected after reminders this month: ₹X", counting payments marked within 7 days after a reminder was sent.
- A simple monthly summary: total collected, number of reminders sent, and amount collected after reminders, plus a lifetime "FeeBook has helped you collect ₹X" figure.

7. Trial and subscription (manual UPI payments)

- New accounts get a 7-day free trial with full access, starting from signup.

- Show a small banner with days left in the trial, and a reminder 2 days before it ends.

- After the trial or a paid month ends, the user can still view their data but cannot add or edit anything until they pay. Show a friendly paywall: "Continue for ₹199/month," with their personal value stats from section 6.

- Payment page: show my UPI QR code image and UPI ID (I will upload the QR image), the amount ₹199, and the steps: "Pay ₹199 using any UPI app, then enter the UTR / transaction ID below." Include an optional screenshot upload.

- After submitting, the account status becomes "payment pending" and the user gets full access for 48 hours while I verify.

- Admin page, visible only to my admin account: a list of pending payments with user name, email, UTR, screenshot, and date. One button to "Approve" (activates the account for 30 days from approval) and one to "Reject" (returns the user to the paywall with a message to contact support).

- Store subscription status (trial / pending / active / expired), dates, and payment history per user.

- Settings page shows plan status and the date the current paid month ends, with a "Renew" button that leads to the payment page.

- Show a renewal reminder banner 3 days before a paid month ends.

Use rupee formatting everywhere. Do not add attendance, analytics, or features beyond those listed.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7d1004f8-0e29-4a91-bed0-b5ae14ea4867).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
