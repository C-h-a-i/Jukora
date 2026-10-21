# Apply fee history change

Adds a record of fee changes per student, so raising a fee doesn't change what earlier months owed.

## Steps
1. Apply `drizzle/migrations/0005_fee_history.sql` to the database exactly as written (byte-for-byte, no edits).
2. Confirm with read-only queries:
   - table `public.fee_changes` exists (information_schema.tables)
   - row level security is on (`pg_class.relrowsecurity = true`)
   - the four policies (own read/insert/update/delete) are present (pg_policies)
3. Check the build log stays clean.

## Technical details
The file creates `fee_changes` (student_id → students, from_month must be the 1st, fee >= 0, unique per student+month), grants to authenticated/service_role, enables RLS, and adds owner-only policies with `can_write()` gating writes and student-ownership checks.
