export type PayMode = "cash" | "upi" | "other";

export interface Student {
  id: string;
  name: string;
  parent_name: string;
  parent_phone: string;
  subjects: string[];
  batch_id: string | null;
  monthly_fee: number;
  due_day: number;
  joining_date: string; // YYYY-MM-DD
  active: boolean;
  created_at?: string; // when the student was added to FeeBook
  message_language?: string | null; // null = tutor's default
  school?: string | null;
  society?: string | null;
  left_reason?: string | null;
  school_id?: string | null;
  society_id?: string | null;
  grade?: number | null;
  board?: string | null;
  consent_at?: string | null;
  consent_method?: string | null;
  listing_consent?: boolean;
  /** "From this month on, the fee is X", sorted by from_month. Empty = monthly_fee applies to every month. */
  fee_history?: FeeChange[];
}
export interface FeeChange {
  from_month: string; // YYYY-MM-01
  monthly_fee: number;
}
export interface Payment {
  id: string;
  student_id: string;
  month: string; // YYYY-MM-01
  amount: number;
  paid_on: string;
  mode: PayMode;
  created_at: string;
}
export interface Reminder {
  id: string;
  student_id: string;
  month: string;
  sent_at: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`;
}
export function shiftMonth(key: string, delta: number): string {
  const [y = 0, m = 1] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 1 + delta, 1));
}
export function monthLabel(key: string, locale = "en-IN"): string {
  const [y = 0, m = 1] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
}
export function todayISO(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The student's fee rate in a given month, using fee history when there is any. */
export function rateForMonth(s: Student, month: string): number {
  const h = s.fee_history ?? [];
  if (h.length === 0) return s.monthly_fee;
  let rate = h[0]!.monthly_fee; // months before the first recorded change use the earliest known fee
  for (const c of h) if (c.from_month <= month) rate = c.monthly_fee;
  return rate;
}

/** Fee owed for a month: only if the student had joined by the end of that month. */
export function feeForMonth(s: Student, month: string): number {
  const [y = 0, m = 1] = month.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const monthEnd = `${y}-${pad(m)}-${pad(lastDay)}`;
  return s.joining_date <= monthEnd ? rateForMonth(s, month) : 0;
}

/**
 * Fee-history rows to save when a student's fee changes from `oldFee` to `newFee` starting `fromMonth`.
 * The first time, it also records the old fee from the joining month, so earlier months keep it.
 */
export function feeChangeRows(s: Student, oldFee: number, newFee: number, fromMonth: string): FeeChange[] {
  const rows: FeeChange[] = [];
  const joined = s.joining_date.slice(0, 7) + "-01";
  if (!s.fee_history?.length && joined < fromMonth) rows.push({ from_month: joined, monthly_fee: oldFee });
  rows.push({ from_month: fromMonth, monthly_fee: newFee });
  return rows;
}

export type FeeStatus = "paid" | "partial" | "unpaid";
export function feeStatus(fee: number, paid: number): FeeStatus {
  if (paid >= fee) return "paid";
  if (paid > 0) return "partial";
  return "unpaid";
}

/**
 * Days past the due date (negative = not due yet).
 * If the student joined that month after the due day, the fee is due from the joining date instead.
 */
export function daysOverdue(month: string, dueDay: number, today: Date, joiningDate?: string): number {
  const [y = 0, m = 1] = month.split("-").map(Number);
  let due = new Date(y, m - 1, dueDay);
  if (joiningDate && joiningDate.slice(0, 7) === month.slice(0, 7)) {
    const [jy = 0, jm = 1, jd = 1] = joiningDate.split("-").map(Number);
    const joined = new Date(jy, jm - 1, jd);
    if (joined > due) due = joined;
  }
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((t.getTime() - due.getTime()) / 86400000);
}

export interface MonthRow {
  student: Student;
  fee: number;
  paid: number;
  pending: number;
  status: FeeStatus;
  overdueDays: number;
  lastReminder: Reminder | null;
  /** Unpaid amount from earlier months (see arrearsBefore). */
  arrears: number;
  arrearsMonths: string[];
}

export function buildMonthRows(
  students: Student[],
  payments: Payment[],
  reminders: Reminder[],
  month: string,
  today: Date,
): MonthRow[] {
  const rows: MonthRow[] = [];
  for (const s of students) {
    const sp = payments.filter((p) => p.student_id === s.id && p.month === month);
    const paid = sp.reduce((a, p) => a + p.amount, 0);
    if (!s.active && paid === 0) continue;
    const fee = feeForMonth(s, month);
    if (fee === 0 && paid === 0) continue;
    const rs = reminders
      .filter((r) => r.student_id === s.id && r.month === month)
      .sort((a, b) => b.sent_at.localeCompare(a.sent_at));
    rows.push({
      student: s,
      fee,
      paid,
      pending: Math.max(0, fee - paid),
      status: feeStatus(fee, paid),
      overdueDays: daysOverdue(month, s.due_day, today, s.joining_date),
      lastReminder: rs[0] ?? null,
      ...arrearsBefore(s, payments, month),
    });
  }
  return rows;
}

/**
 * Unpaid fees from months before `month`.
 * Counting starts from the later of the joining month and the month the student
 * was added to FeeBook, so old months the tutor never tracked here don't show up as dues.
 */
export function arrearsBefore(
  s: Student,
  payments: Payment[],
  month: string,
): { arrears: number; arrearsMonths: string[] } {
  const joined = s.joining_date.slice(0, 7) + "-01";
  const added = s.created_at ? monthKey(new Date(s.created_at)) : joined;
  let m = joined > added ? joined : added;
  // Look back at most 36 months, counting back from `month` (not forward from the start, which
  // would drop the most recent months once a student has been tracked for over three years).
  const earliest = shiftMonth(month, -36);
  if (m < earliest) m = earliest;
  let arrears = 0;
  const arrearsMonths: string[] = [];
  for (; m < month; m = shiftMonth(m, 1)) {
    const fee = feeForMonth(s, m);
    const paid = payments.filter((p) => p.student_id === s.id && p.month === m).reduce((a, p) => a + p.amount, 0);
    if (fee > paid) {
      arrears += fee - paid;
      arrearsMonths.push(m);
    }
  }
  return { arrears, arrearsMonths };
}

/**
 * Splits a payment across months: older unpaid months first (oldest first),
 * then whatever is left goes to `month` (including any extra paid in advance).
 */
export function allocatePayment(
  s: Student,
  payments: Payment[],
  month: string,
  amount: number,
): { month: string; amount: number }[] {
  const out: { month: string; amount: number }[] = [];
  let left = Math.round(amount);
  for (const m of arrearsBefore(s, payments, month).arrearsMonths) {
    if (left <= 0) break;
    const paid = payments.filter((p) => p.student_id === s.id && p.month === m).reduce((a, p) => a + p.amount, 0);
    const take = Math.min(left, feeForMonth(s, m) - paid);
    if (take > 0) {
      out.push({ month: m, amount: take });
      left -= take;
    }
  }
  if (left > 0) out.push({ month, amount: left });
  return out;
}

/** Total older dues across active students, as of `month`. */
export function totalArrears(students: Student[], payments: Payment[], month: string): { amount: number; students: number } {
  let amount = 0;
  let count = 0;
  for (const s of students) {
    if (!s.active) continue;
    const a = arrearsBefore(s, payments, month).arrears;
    if (a > 0) {
      amount += a;
      count++;
    }
  }
  return { amount, students: count };
}

/** Unpaid/partial rows: students owing the most months first, then most overdue. */
export function unpaidSorted(rows: MonthRow[]): MonthRow[] {
  return rows
    .filter((r) => r.pending > 0)
    .sort(
      (a, b) =>
        b.arrearsMonths.length - a.arrearsMonths.length || b.overdueDays - a.overdueDays || b.pending - a.pending,
    );
}

const WEEK = 7 * 86400000;
/**
 * A payment counts as "after reminder" if it was marked within 7 days after a reminder for the same student
 * (any month, since one reminder can bring in older dues too).
 */
export function isAfterReminder(p: Payment, reminders: Reminder[]): boolean {
  const t = new Date(p.created_at).getTime();
  return reminders.some((r) => {
    if (r.student_id !== p.student_id) return false;
    const s = new Date(r.sent_at).getTime();
    return t >= s && t <= s + WEEK;
  });
}

export function sumAfterReminders(payments: Payment[], reminders: Reminder[]): number {
  return payments.filter((p) => isAfterReminder(p, reminders)).reduce((a, p) => a + p.amount, 0);
}

/** Payments whose marking date falls in a calendar month (for "this month" value stats). */
export function paymentsMarkedIn(payments: Payment[], month: string): Payment[] {
  return payments.filter((p) => monthKey(new Date(p.created_at)) === month);
}
