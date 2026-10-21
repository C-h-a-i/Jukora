/** Languages for messages parents receive (reminders, receipts) and the parent pay page. */
export type Lang = "en" | "kn" | "hi";

export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
];

export const isLang = (v: unknown): v is Lang => v === "en" || v === "kn" || v === "hi";

/** Locale used for month names and dates in each language. */
export const LOCALE: Record<Lang, string> = { en: "en-IN", kn: "kn-IN", hi: "hi-IN" };

/** Which language to message a student's parent in: the student's own choice, else the tutor's default. */
export function langFor(studentLang: string | null | undefined, tutorLang: string | null | undefined): Lang {
  if (isLang(studentLang)) return studentLang;
  if (isLang(tutorLang)) return tutorLang;
  return "en";
}

/** Text on the public page parents open from a reminder. */
export const PAY_PAGE: Record<
  Lang,
  {
    feeFor: string;
    payWith: (amount: string) => string;
    orPayTo: string;
    copied: string;
    safety: (name: string) => string;
    invalidTitle: string;
    invalidBody: string;
    loading: string;
    sentBefore: string; // text before the FeeBook link
    sentAfter: string; // text after it
    tagline: string;
    yourTutor: string;
  }
> = {
  en: {
    feeFor: "Tuition fee for",
    payWith: (a) => `Pay ${a} with UPI app`,
    orPayTo: "Or pay to this UPI ID",
    copied: "UPI ID copied",
    safety: (n) =>
      `The money goes directly to ${n}. Check that the name shown in your UPI app is correct before paying, and let your tutor know once you have paid.`,
    invalidTitle: "This payment link isn't valid",
    invalidBody: "Please ask your tutor to send the reminder again.",
    loading: "Loading…",
    sentBefore: "Sent with ",
    sentAfter: "",
    tagline: "Fee tracking for tutors",
    yourTutor: "your tutor",
  },
  kn: {
    feeFor: "ಟ್ಯೂಷನ್ ಶುಲ್ಕ",
    payWith: (a) => `UPI ಆ್ಯಪ್ ಮೂಲಕ ${a} ಪಾವತಿಸಿ`,
    orPayTo: "ಅಥವಾ ಈ UPI ID ಗೆ ಪಾವತಿಸಿ",
    copied: "UPI ID ನಕಲಿಸಲಾಗಿದೆ",
    safety: (n) =>
      `ಹಣ ನೇರವಾಗಿ ${n} ಅವರಿಗೆ ಹೋಗುತ್ತದೆ. ಪಾವತಿಸುವ ಮೊದಲು ನಿಮ್ಮ UPI ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಾಣುವ ಹೆಸರನ್ನು ಪರಿಶೀಲಿಸಿ, ಮತ್ತು ಪಾವತಿಸಿದ ನಂತರ ನಿಮ್ಮ ಟ್ಯೂಟರ್‌ಗೆ ತಿಳಿಸಿ.`,
    invalidTitle: "ಈ ಪಾವತಿ ಲಿಂಕ್ ಮಾನ್ಯವಾಗಿಲ್ಲ",
    invalidBody: "ದಯವಿಟ್ಟು ರಿಮೈಂಡರ್ ಅನ್ನು ಮತ್ತೆ ಕಳುಹಿಸಲು ನಿಮ್ಮ ಟ್ಯೂಟರ್‌ಗೆ ಹೇಳಿ.",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    sentBefore: "",
    sentAfter: " ಮೂಲಕ ಕಳುಹಿಸಲಾಗಿದೆ",
    tagline: "ಟ್ಯೂಟರ್‌ಗಳಿಗಾಗಿ ಶುಲ್ಕ ಲೆಕ್ಕ",
    yourTutor: "ನಿಮ್ಮ ಟ್ಯೂಟರ್",
  },
  hi: {
    feeFor: "ट्यूशन फीस",
    payWith: (a) => `UPI ऐप से ${a} का भुगतान करें`,
    orPayTo: "या इस UPI ID पर भुगतान करें",
    copied: "UPI ID कॉपी हो गई",
    safety: (n) =>
      `पैसे सीधे ${n} को जाते हैं। भुगतान से पहले अपने UPI ऐप में दिख रहा नाम जांच लें, और भुगतान के बाद अपने ट्यूटर को बता दें।`,
    invalidTitle: "यह भुगतान लिंक मान्य नहीं है",
    invalidBody: "कृपया अपने ट्यूटर से रिमाइंडर दोबारा भेजने को कहें।",
    loading: "लोड हो रहा है…",
    sentBefore: "",
    sentAfter: " से भेजा गया",
    tagline: "ट्यूटर्स के लिए फीस ट्रैकिंग",
    yourTutor: "आपके ट्यूटर",
  },
};
