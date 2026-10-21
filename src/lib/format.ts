import type { PayMode } from "./fees";
import { monthLabel } from "./fees";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const rupees = (n: number) => inr.format(n || 0);

export const fmtDate = (d: string | Date) =>
  new Date(typeof d === "string" && d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const fmtDateTime = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const modeLabel: Record<PayMode, string> = { cash: "Cash", upi: "UPI", other: "Other" };

export const isValidPhone = (p: string) => /^[6-9]\d{9}$/.test(p);
export const cleanPhone = (p: string) => p.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");

export function waLink(phone: string, text: string) {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
}

export function reminderText(o: {
  parent: string;
  student: string;
  amount: number;
  month: string;
  tutor: string;
  /** Unpaid amount from earlier months, if any. */
  arrears?: number;
  /** Link that opens the parent's UPI app with the amount filled in. */
  payLink?: string | null;
}) {
  const older = o.arrears && o.arrears > 0
    ? ` ${rupees(o.arrears)} from earlier months is also pending, so the total due is ${rupees(o.amount + o.arrears)}.`
    : "";
  const pay = o.payLink ? `\n\nPay instantly with any UPI app: ${o.payLink}` : "";
  return `Namaste ${o.parent}, this is a gentle reminder that ${o.student}'s tuition fee of ${rupees(o.amount)} for ${monthLabel(o.month)} is pending.${older} Kindly pay at your convenience.${pay}\n\nThank you! – ${o.tutor}`;
}

/** Valid UPI ID like name@okhdfcbank or 9876543210@ybl. */
export const isValidUpiId = (v: string) => /^[A-Za-z0-9._-]{2,64}@[A-Za-z][A-Za-z0-9.-]{1,63}$/.test(v);

/** upi:// deep link that opens a UPI app with payee, amount and note filled in. */
export function upiLink(o: { upiId: string; name: string; amount?: number | null | undefined; note?: string | undefined }) {
  const q = new URLSearchParams({ pa: o.upiId, pn: o.name || "Tutor", cu: "INR" });
  if (o.amount && o.amount > 0) q.set("am", o.amount.toFixed(2));
  if (o.note) q.set("tn", o.note.slice(0, 50));
  // Keep "@" literal in the UPI ID, as in standard UPI QR codes; some apps reject "%40".
  return `upi://pay?${q.toString().replace(/\+/g, "%20").replace(/%40/g, "@")}`;
}

/**
 * Public FeeBook page that parents open from WhatsApp (WhatsApp doesn't make upi:// links tappable).
 * Only the amount and a short note go in the link; the UPI ID is looked up from the tutor's profile.
 */
export function feePayLink(origin: string, tutorId: string, amount: number, note: string) {
  const q = new URLSearchParams({ a: String(Math.round(amount)), n: note.slice(0, 50) });
  return `${origin}/p/${tutorId}?${q.toString()}`;
}

/** 1st, 2nd, 3rd, 4th … 21st, 22nd */
export function ordinal(n: number) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

export function receiptText(o: {
  student: string;
  month: string;
  /** All months this payment covers, if more than one. */
  months?: string[];
  amount: number;
  date: string;
  mode: PayMode;
  tutor: string;
  balance: number;
}) {
  return [
    `*Fee Receipt*`,
    ``,
    `Student: ${o.student}`,
    o.months && o.months.length > 1 ? `Months: ${o.months.map(monthLabel).join(", ")}` : `Month: ${monthLabel(o.month)}`,
    `Amount paid: ${rupees(o.amount)}`,
    `Date: ${fmtDate(o.date)}`,
    `Payment mode: ${modeLabel[o.mode]}`,
    ...(o.balance > 0 ? [`Balance due: ${rupees(o.balance)}`] : []),
    ``,
    `Thank you! – ${o.tutor}`,
  ].join("\n");
}
