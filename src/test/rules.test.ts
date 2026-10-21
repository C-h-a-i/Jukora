import { describe, expect, it } from "vitest";
import { buildMonthRows, daysOverdue, feeStatus, isAfterReminder, unpaidSorted, type Student } from "@/lib/fees";
import { getAccess } from "@/lib/subscription";
import { reminderText } from "@/lib/format";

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

describe("subscription access", () => {
  const now = new Date("2026-10-21T00:00:00Z");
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
