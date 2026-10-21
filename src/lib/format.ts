import type { PayMode } from "./fees";
import { monthLabel } from "./fees";
import { LOCALE, type Lang } from "./lang";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const rupees = (n: number) => inr.format(n || 0);

export const fmtDate = (d: string | Date, locale = "en-IN") =>
  new Date(typeof d === "string" && d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString(locale, {
    day: "numeric",
    month: locale.startsWith("en") ? "short" : "long",
    year: "numeric",
  });
export const fmtDateTime = (d: string, locale = "en-IN") =>
  new Date(d).toLocaleString(locale, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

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
  /** Language the parent reads messages in. */
  lang?: Lang;
}) {
  const lang = o.lang ?? "en";
  const month = monthLabel(o.month, LOCALE[lang]);
  const amt = rupees(o.amount);
  const hasOlder = !!o.arrears && o.arrears > 0;
  const older = hasOlder ? rupees(o.arrears!) : "";
  const total = rupees(o.amount + (o.arrears ?? 0));
  if (lang === "kn") {
    return [
      `ನಮಸ್ಕಾರ ${o.parent}, ${o.student} ಅವರ ${month} ತಿಂಗಳ ಟ್ಯೂಷನ್ ಶುಲ್ಕ ${amt} ಬಾಕಿ ಇದೆ ಎಂದು ವಿನಮ್ರವಾಗಿ ನೆನಪಿಸುತ್ತಿದ್ದೇವೆ.`,
      hasOlder ? ` ಹಿಂದಿನ ತಿಂಗಳುಗಳ ${older} ಕೂಡ ಬಾಕಿ ಇದೆ, ಒಟ್ಟು ${total} ಪಾವತಿಸಬೇಕಿದೆ.` : "",
      ` ದಯವಿಟ್ಟು ನಿಮಗೆ ಅನುಕೂಲವಾದಾಗ ಪಾವತಿಸಿ.`,
      o.payLink ? `\n\nಯಾವುದೇ UPI ಆ್ಯಪ್ ಮೂಲಕ ತಕ್ಷಣ ಪಾವತಿಸಿ: ${o.payLink}` : "",
      `\n\nಧನ್ಯವಾದಗಳು! – ${o.tutor}`,
    ].join("");
  }
  if (lang === "hi") {
    return [
      `नमस्ते ${o.parent}, आपको याद दिलाना चाहते हैं कि ${o.student} की ${month} की ट्यूशन फीस ${amt} अभी बाकी है।`,
      hasOlder ? ` पिछले महीनों के ${older} भी बाकी हैं, इसलिए कुल ${total} देने हैं।` : "",
      ` कृपया अपनी सुविधा अनुसार भुगतान करें।`,
      o.payLink ? `\n\nकिसी भी UPI ऐप से तुरंत भुगतान करें: ${o.payLink}` : "",
      `\n\nधन्यवाद! – ${o.tutor}`,
    ].join("");
  }
  const olderEn = hasOlder ? ` ${older} from earlier months is also pending, so the total due is ${total}.` : "";
  const pay = o.payLink ? `\n\nPay instantly with any UPI app: ${o.payLink}` : "";
  return `Namaste ${o.parent}, this is a gentle reminder that ${o.student}'s tuition fee of ${amt} for ${month} is pending.${olderEn} Kindly pay at your convenience.${pay}\n\nThank you! – ${o.tutor}`;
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
export function feePayLink(origin: string, tutorId: string, amount: number, note: string, lang: Lang = "en") {
  const q = new URLSearchParams({ a: String(Math.round(amount)), n: note.slice(0, 50) });
  if (lang !== "en") q.set("l", lang);
  return `${origin}/p/${tutorId}?${q.toString()}`;
}

/** 1st, 2nd, 3rd, 4th … 21st, 22nd */
export function ordinal(n: number) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

const RECEIPT: Record<
  Lang,
  { title: string; student: string; month: string; months: string; paid: string; date: string; mode: string; balance: string; thanks: string; modes: Record<PayMode, string> }
> = {
  en: { title: "Fee Receipt", student: "Student", month: "Month", months: "Months", paid: "Amount paid", date: "Date", mode: "Payment mode", balance: "Balance due", thanks: "Thank you!", modes: { cash: "Cash", upi: "UPI", other: "Other" } },
  kn: { title: "ಶುಲ್ಕ ರಸೀದಿ", student: "ವಿದ್ಯಾರ್ಥಿ", month: "ತಿಂಗಳು", months: "ತಿಂಗಳುಗಳು", paid: "ಪಾವತಿಸಿದ ಮೊತ್ತ", date: "ದಿನಾಂಕ", mode: "ಪಾವತಿ ವಿಧಾನ", balance: "ಬಾಕಿ ಮೊತ್ತ", thanks: "ಧನ್ಯವಾದಗಳು!", modes: { cash: "ನಗದು", upi: "UPI", other: "ಇತರೆ" } },
  hi: { title: "फीस रसीद", student: "छात्र", month: "महीना", months: "महीने", paid: "भुगतान राशि", date: "तारीख", mode: "भुगतान का तरीका", balance: "बाकी राशि", thanks: "धन्यवाद!", modes: { cash: "नकद", upi: "UPI", other: "अन्य" } },
};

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
  lang?: Lang;
}) {
  const lang = o.lang ?? "en";
  const t = RECEIPT[lang];
  const loc = LOCALE[lang];
  const date = new Date(o.date.length === 10 ? o.date + "T00:00:00" : o.date).toLocaleDateString(loc, {
    day: "numeric",
    month: lang === "en" ? "short" : "long",
    year: "numeric",
  });
  return [
    `*${t.title}*`,
    ``,
    `${t.student}: ${o.student}`,
    o.months && o.months.length > 1
      ? `${t.months}: ${o.months.map((m) => monthLabel(m, loc)).join(", ")}`
      : `${t.month}: ${monthLabel(o.month, loc)}`,
    `${t.paid}: ${rupees(o.amount)}`,
    `${t.date}: ${date}`,
    `${t.mode}: ${t.modes[o.mode]}`,
    ...(o.balance > 0 ? [`${t.balance}: ${rupees(o.balance)}`] : []),
    ``,
    `${t.thanks} – ${o.tutor}`,
  ].join("\n");
}
