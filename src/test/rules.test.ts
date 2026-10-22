import { describe, expect, it } from "vitest";
import { allocatePayment, arrearsBefore, buildMonthRows, feeChangeRows, feeForMonth, daysOverdue, feeStatus, isAfterReminder, unpaidSorted, type Payment, type Student } from "@/lib/fees";
import { getAccess } from "@/lib/subscription";
import { feePayLink, isValidUpiId, ordinal, receiptText, reminderText, upiLink } from "@/lib/format";
import { langFor } from "@/lib/lang";

const st = (id: string, fee: number, due = 5, join = "2026-01-01"): Student => ({
  id, name: id, parent_name: "P", parent_phone: "9876543210", subjects: [], batch_id: null,
  monthly_fee: fee, due_day: due, joining_date: join, active: true,
});

describe("fees", () => {
  it("partial payment is partial, full is paid", () => {
    expect(feeStatus(1000, 400)).toBe("partial");
    expect(feeStatus(1000, 1000)).toBe("paid");
    expect(feeStatus(1000, 0)).toBe("unpaid");
  });
  it("overdue counted from due day", () => {
    expect(daysOverdue("2026-10-01", 5, new Date(2026, 9, 21))).toBe(16);
  });
  it("joining after the due day: due from the joining date", () => {
    expect(daysOverdue("2026-10-01", 5, new Date(2026, 9, 21), "2026-10-21")).toBe(0);
    expect(daysOverdue("2026-10-01", 5, new Date(2026, 9, 25), "2026-10-21")).toBe(4);
    expect(daysOverdue("2026-10-01", 5, new Date(2026, 9, 21), "2026-10-02")).toBe(16);
    expect(daysOverdue("2026-11-01", 5, new Date(2026, 10, 10), "2026-10-21")).toBe(5);
  });
  it("sorts most overdue first and skips students joined later", () => {
    const rows = buildMonthRows([st("a", 500, 15), st("b", 500, 2), st("c", 500, 5, "2026-11-03")], [], [], "2026-10-01", new Date(2026, 9, 21));
    expect(unpaidSorted(rows).map((r) => r.student.id)).toEqual(["b", "a"]);
  });
  it("after-reminder window is 7 days", () => {
    const r = [{ id: "r", student_id: "a", month: "2026-10-01", sent_at: "2026-10-10T10:00:00Z" }];
    const p = (at: string) => ({ id: "p", student_id: "a", month: "2026-10-01", amount: 500, paid_on: "2026-10-12", mode: "upi" as const, created_at: at });
    expect(isAfterReminder(p("2026-10-16T10:00:00Z"), r)).toBe(true);
    expect(isAfterReminder(p("2026-10-18T10:00:00Z"), r)).toBe(false);
  });
  it("reminder text uses +rupee amount", () => {
    expect(reminderText({ parent: "Mrs Sharma", student: "Riya", amount: 1500, month: "2026-10-01", tutor: "Anita" })).toContain("₹1,500 for October 2026");
  });
});

describe("older dues", () => {
  const pay = (month: string, amount: number): Payment => ({
    id: month, student_id: "a", month, amount, paid_on: month, mode: "upi", created_at: month + "T10:00:00Z",
  });
  it("counts unpaid and partial earlier months", () => {
    const s = { ...st("a", 1000, 5, "2026-07-10"), created_at: "2026-07-10T00:00:00Z" };
    const r = arrearsBefore(s, [pay("2026-07-01", 1000), pay("2026-08-01", 400)], "2026-10-01");
    expect(r.arrears).toBe(600 + 1000);
    expect(r.arrearsMonths).toEqual(["2026-08-01", "2026-09-01"]);
  });
  it("ignores months before the student was added to FeeBook", () => {
    const s = { ...st("a", 1000, 5, "2024-01-01"), created_at: "2026-10-02T00:00:00Z" };
    expect(arrearsBefore(s, [], "2026-10-01").arrears).toBe(0);
    expect(arrearsBefore(s, [], "2026-11-01").arrears).toBe(1000);
  });
  it("after 3+ years, still counts the most recent months (36-month look-back)", () => {
    const s = { ...st("a", 1000, 5, "2022-01-01"), created_at: "2022-01-01T00:00:00Z" };
    // Paid everything except last month.
    const paid: Payment[] = [];
    for (let m = "2022-01-01"; m < "2026-09-01"; ) {
      paid.push(pay(m, 1000));
      const [y, mo] = m.split("-").map(Number) as [number, number];
      m = mo === 12 ? `${y + 1}-01-01` : `${y}-${String(mo + 1).padStart(2, "0")}-01`;
    }
    const r = arrearsBefore(s, paid, "2026-10-01");
    expect(r.arrearsMonths).toEqual(["2026-09-01"]);
    expect(r.arrears).toBe(1000);
  });
  it("students owing several months sort first", () => {
    const a = { ...st("a", 500, 20), created_at: "2026-10-01T00:00:00Z" };
    const b = { ...st("b", 500, 20), created_at: "2026-08-01T00:00:00Z" };
    const rows = buildMonthRows([a, b], [], [], "2026-10-01", new Date(2026, 9, 21));
    expect(unpaidSorted(rows).map((r) => r.student.id)).toEqual(["b", "a"]);
  });
  it("payments clear the oldest month first, extra goes to the current month", () => {
    const s = { ...st("a", 1000, 5, "2026-08-01"), created_at: "2026-08-01T00:00:00Z" };
    const prior = [pay("2026-08-01", 400)];
    expect(allocatePayment(s, prior, "2026-10-01", 2000)).toEqual([
      { month: "2026-08-01", amount: 600 },
      { month: "2026-09-01", amount: 1000 },
      { month: "2026-10-01", amount: 400 },
    ]);
    expect(allocatePayment(s, prior, "2026-10-01", 3000).at(-1)).toEqual({ month: "2026-10-01", amount: 1400 });
    expect(allocatePayment(s, prior, "2026-10-01", 300)).toEqual([{ month: "2026-08-01", amount: 300 }]);
  });
  it("reminder credit counts older-month payments too", () => {
    const r = [{ id: "r", student_id: "a", month: "2026-10-01", sent_at: "2026-10-10T10:00:00Z" }];
    expect(isAfterReminder({ ...pay("2026-08-01", 600), created_at: "2026-10-12T10:00:00Z" }, r)).toBe(true);
  });
  it("ordinals", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 28].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "28th"]);
  });
  it("reminder mentions older dues, total and pay link", () => {
    const t = reminderText({ parent: "P", student: "Riya", amount: 1500, arrears: 3000, month: "2026-10-01", tutor: "Anita", payLink: "https://x/p/1?a=4500" });
    expect(t).toContain("₹1,500 for October 2026");
    expect(t).toContain("₹3,000 from earlier months");
    expect(t).toContain("₹4,500");
    expect(t).toContain("https://x/p/1?a=4500");
  });
});

describe("fee history", () => {
  it("a fee raise doesn't change what past months owed", () => {
    const base = { ...st("a", 1200, 5, "2026-06-15"), created_at: "2026-06-15T00:00:00Z" };
    const rows = feeChangeRows({ ...base, monthly_fee: 1000 }, 1000, 1200, "2026-10-01");
    expect(rows).toEqual([
      { from_month: "2026-06-01", monthly_fee: 1000 },
      { from_month: "2026-10-01", monthly_fee: 1200 },
    ]);
    const s = { ...base, fee_history: rows };
    expect(feeForMonth(s, "2026-09-01")).toBe(1000);
    expect(feeForMonth(s, "2026-10-01")).toBe(1200);
    const paidFull = ["2026-06-01", "2026-07-01", "2026-08-01", "2026-09-01"].map((m) => ({
      id: m, student_id: "a", month: m, amount: 1000, paid_on: m, mode: "cash" as const, created_at: m + "T10:00:00Z",
    }));
    expect(arrearsBefore(s, paidFull, "2026-10-01").arrears).toBe(0);
  });
  it("second change only adds the new row", () => {
    const s = { ...st("a", 1200), fee_history: [{ from_month: "2026-01-01", monthly_fee: 1000 }, { from_month: "2026-10-01", monthly_fee: 1200 }] };
    expect(feeChangeRows(s, 1200, 1500, "2027-04-01")).toEqual([{ from_month: "2027-04-01", monthly_fee: 1500 }]);
  });
  it("no history means monthly_fee everywhere", () => {
    expect(feeForMonth(st("a", 800), "2026-03-01")).toBe(800);
  });
});

describe("upi", () => {
  it("validates UPI IDs", () => {
    expect(isValidUpiId("9876543210@ybl")).toBe(true);
    expect(isValidUpiId("anita.sharma@okhdfcbank")).toBe(true);
    expect(isValidUpiId("anita sharma")).toBe(false);
    expect(isValidUpiId("@ybl")).toBe(false);
  });
  it("builds upi and pay links", () => {
    const l = upiLink({ upiId: "a@ybl", name: "Anita S", amount: 1500, note: "Riya fee" });
    expect(l.startsWith("upi://pay?pa=a@ybl&pn=Anita%20S&cu=INR&am=1500.00&tn=Riya%20fee")).toBe(true);
    expect(feePayLink("https://feebook.app", "abc", 1500, "Riya fee")).toBe("https://feebook.app/p/abc?a=1500&n=Riya+fee");
  });
});

describe("subscription access", () => {
  const now = new Date("2026-10-21T00:00:00Z");
  it("free mode: anyone can edit, no banners, even with an expired trial or no row", () => {
    const expired = { status: "expired" as const, trial_ends_at: "2026-09-01T00:00:00Z", paid_until: null, pending_until: null, notice: null };
    for (const sub of [expired, null]) {
      const a = getAccess(sub, now, false);
      expect(a).toMatchObject({ mode: "free", canWrite: true, banner: null });
    }
    expect(getAccess(expired, now, true).canWrite).toBe(false);
  });
  it("trial ending warns at 2 days", () => {
    const a = getAccess({ status: "trial", trial_ends_at: "2026-10-23T00:00:00Z", paid_until: null, pending_until: null, notice: null }, now);
    expect(a.canWrite).toBe(true);
    expect(a.banner).toBe("trial-ending");
  });
  it("expired trial is read-only", () => {
    expect(getAccess({ status: "trial", trial_ends_at: "2026-10-20T00:00:00Z", paid_until: null, pending_until: null, notice: null }, now).canWrite).toBe(false);
  });
  it("pending gives access until pending_until", () => {
    expect(getAccess({ status: "pending", trial_ends_at: "2026-10-01T00:00:00Z", paid_until: null, pending_until: "2026-10-22T00:00:00Z", notice: null }, now).mode).toBe("pending");
  });
  it("active renew banner 3 days before end", () => {
    const a = getAccess({ status: "active", trial_ends_at: "2026-10-01T00:00:00Z", paid_until: "2026-10-24T00:00:00Z", pending_until: null, notice: null }, now);
    expect(a.banner).toBe("renew-soon");
  });
});

describe("messages in Kannada and Hindi", () => {
  const base = { parent: "Mrs Sharma", student: "Riya", amount: 1500, month: "2026-10-01", tutor: "Anita" };
  it("reminders in each language keep amount, link and tutor name", () => {
    for (const lang of ["en", "kn", "hi"] as const) {
      const t = reminderText({ ...base, arrears: 3000, payLink: "https://getfeebook.in/p/x", lang });
      expect(t).toContain("₹1,500");
      expect(t).toContain("₹3,000");
      expect(t).toContain("₹4,500");
      expect(t).toContain("https://getfeebook.in/p/x");
      expect(t).toContain("Anita");
    }
    expect(reminderText({ ...base, lang: "kn" })).toContain("ನಮಸ್ಕಾರ");
    expect(reminderText({ ...base, lang: "hi" })).toContain("नमस्ते");
    expect(reminderText({ ...base, lang: "kn" })).not.toContain("ಹಿಂದಿನ ತಿಂಗಳುಗಳ");
  });
  it("receipts are translated", () => {
    const r = (lang: "kn" | "hi") =>
      receiptText({ student: "Riya", month: "2026-10-01", amount: 1500, date: "2026-10-21", mode: "cash", tutor: "Anita", balance: 0, lang });
    expect(r("kn")).toContain("ಶುಲ್ಕ ರಸೀದಿ");
    expect(r("kn")).toContain("ನಗದು");
    expect(r("hi")).toContain("फीस रसीद");
    expect(r("hi")).toContain("नकद");
  });
  it("picks the student's language, else the tutor's, else English", () => {
    expect(langFor("kn", "hi")).toBe("kn");
    expect(langFor(null, "hi")).toBe("hi");
    expect(langFor(undefined, undefined)).toBe("en");
    expect(feePayLink("https://getfeebook.in", "t", 100, "x", "kn")).toContain("l=kn");
    expect(feePayLink("https://getfeebook.in", "t", 100, "x")).not.toContain("l=");
  });
});
