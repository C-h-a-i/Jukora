import type { Lang } from "./lang";

/**
 * One name per subject, so "Maths", "Mathematics" and "math" all match the same tutors.
 * Keep in sync with normalize_subject() in drizzle/migrations/0014_places_and_subjects.sql
 * (src/test/subjects.test.ts fails if they drift apart).
 */
export const SUBJECT_ALIASES: Record<string, string[]> = {
  maths: ["maths", "math", "mathematics", "mathemathics", "ganita", "ganit"],
  science: ["science", "general science", "gen science", "evs", "environmental studies", "environmental science"],
  physics: ["physics", "phy"],
  chemistry: ["chemistry", "chem"],
  biology: ["biology", "bio"],
  english: ["english", "eng", "english language", "english literature"],
  kannada: ["kannada", "kan"],
  hindi: ["hindi", "hin"],
  social_science: ["social science", "social studies", "sst", "social", "history", "geography", "civics"],
  computer_science: ["computer science", "computers", "computer", "cs", "coding", "computer applications", "ip", "informatics practices"],
  accountancy: ["accountancy", "accounts", "accounting"],
  economics: ["economics", "eco"],
  business_studies: ["business studies", "business", "bst"],
  sanskrit: ["sanskrit"],
  french: ["french"],
  all_subjects: ["all subjects", "all", "every subject"],
};

const LOOKUP = new Map<string, string>();
for (const [key, aliases] of Object.entries(SUBJECT_ALIASES)) for (const a of aliases) LOOKUP.set(a, key);

/** "Mathematics" → "maths", "Social Studies" → "social_science", unknown → snake_case of the text. */
export function normalizeSubject(s: string | null | undefined): string | null {
  const k = (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (!k) return null;
  return LOOKUP.get(k) ?? k.replace(/\s+/g, "_");
}

/** Subjects parents pick from on the homepage, most common first. */
export const COMMON_SUBJECTS = [
  "maths",
  "science",
  "english",
  "physics",
  "chemistry",
  "biology",
  "social_science",
  "kannada",
  "hindi",
  "computer_science",
  "accountancy",
  "economics",
  "all_subjects",
] as const;

export const SUBJECT_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    maths: "Maths", science: "Science", physics: "Physics", chemistry: "Chemistry", biology: "Biology",
    english: "English", kannada: "Kannada", hindi: "Hindi", social_science: "Social Science",
    computer_science: "Computer Science", accountancy: "Accountancy", economics: "Economics",
    business_studies: "Business Studies", sanskrit: "Sanskrit", french: "French", all_subjects: "All subjects",
  },
  kn: {
    maths: "ಗಣಿತ", science: "ವಿಜ್ಞಾನ", physics: "ಭೌತಶಾಸ್ತ್ರ", chemistry: "ರಸಾಯನಶಾಸ್ತ್ರ", biology: "ಜೀವಶಾಸ್ತ್ರ",
    english: "ಇಂಗ್ಲಿಷ್", kannada: "ಕನ್ನಡ", hindi: "ಹಿಂದಿ", social_science: "ಸಮಾಜ ವಿಜ್ಞಾನ",
    computer_science: "ಕಂಪ್ಯೂಟರ್ ವಿಜ್ಞಾನ", accountancy: "ಲೆಕ್ಕಶಾಸ್ತ್ರ", economics: "ಅರ್ಥಶಾಸ್ತ್ರ",
    business_studies: "ವ್ಯವಹಾರ ಅಧ್ಯಯನ", sanskrit: "ಸಂಸ್ಕೃತ", french: "ಫ್ರೆಂಚ್", all_subjects: "ಎಲ್ಲಾ ವಿಷಯಗಳು",
  },
  hi: {
    maths: "गणित", science: "विज्ञान", physics: "भौतिकी", chemistry: "रसायन", biology: "जीव विज्ञान",
    english: "अंग्रेज़ी", kannada: "कन्नड़", hindi: "हिंदी", social_science: "सामाजिक विज्ञान",
    computer_science: "कंप्यूटर विज्ञान", accountancy: "अकाउंटेंसी", economics: "अर्थशास्त्र",
    business_studies: "बिज़नेस स्टडीज़", sanskrit: "संस्कृत", french: "फ्रेंच", all_subjects: "सभी विषय",
  },
};

/** Label for a subject key, falling back to a readable version of the key. */
export function subjectLabel(key: string, lang: Lang): string {
  return SUBJECT_LABELS[lang][key] ?? SUBJECT_LABELS.en[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

/** Grade (0 = KG, 1–12, 13 = college) → the class bands tutors pick on their profile. */
export function gradeToClassBand(grade: number): string {
  if (grade <= 0) return "kg";
  if (grade <= 5) return "1-5";
  if (grade <= 8) return "6-8";
  if (grade <= 10) return "9-10";
  if (grade <= 12) return "11-12";
  return "college";
}
