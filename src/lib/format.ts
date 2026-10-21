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

export function reminderText(o: { parent: string; student: string; amount: number; month: string; tutor: string }) {
  return `Namaste ${o.parent}, this is a gentle reminder that ${o.student}'s tuition fee of ${rupees(o.amount)} for ${monthLabel(o.month)} is pending. Kindly pay at your convenience. Thank you! – ${o.tutor}`;
}

export function receiptText(o: {
  student: string;
  month: string;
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
    `Month: ${monthLabel(o.month)}`,
    `Amount paid: ${rupees(o.amount)}`,
    `Date: ${fmtDate(o.date)}`,
    `Payment mode: ${modeLabel[o.mode]}`,
    ...(o.balance > 0 ? [`Balance due: ${rupees(o.balance)}`] : []),
    ``,
    `Thank you! – ${o.tutor}`,
  ].join("\n");
}
