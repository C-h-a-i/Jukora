/** Public tutor profiles: option lists, link (slug) helpers and validation. Labels live in i18n.ts. */

export const CLASS_OPTIONS = ["kg", "1-5", "6-8", "9-10", "11-12", "college"] as const;
export const BOARD_OPTIONS = ["cbse", "icse", "state", "ib"] as const;
export const LANGUAGE_OPTIONS = ["en", "kn", "hi", "ta", "te", "ml", "mr", "ur"] as const;
export const STRENGTH_OPTIONS = [
  "turnaround",
  "basics",
  "toppers",
  "boards_prep",
  "competitive",
  "attention",
  "homework",
  "young",
] as const;
export const MODE_OPTIONS = ["student_home", "tutor_home", "centre", "online"] as const;
export const BATCH_OPTIONS = ["one", "small", "large"] as const;
export const SUBJECT_SUGGESTIONS = [
  "Maths",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Kannada",
  "Hindi",
  "Social Science",
  "Computer Science",
  "Accountancy",
  "Economics",
];
/** The database allows up to 4. More would let every tutor match every kind of student and blunt the ranking. */
export const MAX_STRENGTHS = 4;

export type ClassOpt = (typeof CLASS_OPTIONS)[number];
export type BoardOpt = (typeof BOARD_OPTIONS)[number];
export type LanguageOpt = (typeof LANGUAGE_OPTIONS)[number];
export type StrengthOpt = (typeof STRENGTH_OPTIONS)[number];
export type ModeOpt = (typeof MODE_OPTIONS)[number];
export type BatchOpt = (typeof BATCH_OPTIONS)[number];

/** What the tutor edits (one row per tutor). */
export interface TutorProfile {
  slug: string | null;
  published: boolean;
  photo_url: string | null;
  headline: string;
  bio: string;
  experience_years: number | null;
  qualifications: string;
  subjects: string[];
  classes: string[];
  boards: string[];
  languages: string[];
  strengths: string[];
  strengths_note: string;
  modes: string[];
  area: string;
  society: string;
  city: string;
  timings: string;
  batch_size: string;
  fee_from: number | null;
  fee_to: number | null;
  fee_note: string;
  achievements: string;
  enquiry_phone: string | null;
  show_schools: boolean;
  show_societies: boolean;
  show_retention: boolean;
  society_id: string | null;
  og_image_url?: string | null; // link-preview image (set separately, not part of the form)
}

/** What parents see (from get_public_profile). */
export interface PublicProfile
  extends Omit<TutorProfile, "published" | "show_schools" | "show_societies" | "show_retention" | "slug" | "society_id"> {
  slug: string;
  name: string;
  member_since: string;
  active_students: number;
  schools: string[];
  societies: string[];
  retention?: Retention | null;
}

/** "Best for" labels derived from the strengths a tutor picked. */
export function bestForLevels(strengths: string[]): ("struggling" | "average" | "top" | "young")[] {
  const has = (...k: string[]) => k.some((x) => strengths.includes(x));
  const out: ("struggling" | "average" | "top" | "young")[] = [];
  if (has("turnaround", "basics", "attention")) out.push("struggling");
  if (has("boards_prep", "homework")) out.push("average");
  if (has("toppers", "competitive")) out.push("top");
  if (has("young")) out.push("young");
  return out;
}

/** Computed by the database from FeeBook payment records (retention_stats). Nulls = not enough data yet. */
export interface Retention {
  tracked_since: string | null;
  students_counted: number;
  avg_stay_months: number | null;
  reenrol_year: number;
  reenrol_cohort: number;
  reenrol_pct: number | null;
}

/** 2026 → "2026–27" */
export const academicYear = (y: number) => `${y}–${String((y + 1) % 100).padStart(2, "0")}`;

export const EMPTY_PROFILE: TutorProfile = {
  slug: null,
  published: false,
  photo_url: null,
  headline: "",
  bio: "",
  experience_years: null,
  qualifications: "",
  subjects: [],
  classes: [],
  boards: [],
  languages: [],
  strengths: [],
  strengths_note: "",
  modes: [],
  area: "",
  society: "",
  city: "Bengaluru",
  timings: "",
  batch_size: "",
  fee_from: null,
  fee_to: null,
  fee_note: "",
  achievements: "",
  enquiry_phone: null,
  show_schools: false,
  show_societies: false,
  show_retention: true,
  society_id: null,
};

export const SLUG_RE = /^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$/;

/** "Anita Ma'am" + "Maths" → "anita-maths". */
export function suggestSlug(name: string, subject?: string): string {
  const words = name
    .toLowerCase()
    .replace(/\b(ma'?am|madam|sir|mr|mrs|ms|miss|dr|teacher|tutor)\b\.?/g, " ")
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const first = words[0] ?? "tutor";
  const subj = (subject ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return cleanSlug([first, subj].filter(Boolean).join("-"));
}

/** Turn whatever the tutor types into a valid link part. */
export function cleanSlug(v: string): string {
  return v
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

/** Things a profile needs before it can go live. Returns keys of missing items. */
export function missingForPublish(p: TutorProfile, name: string): ("name" | "slug" | "subjects" | "classes" | "area" | "phone")[] {
  const out: ("name" | "slug" | "subjects" | "classes" | "area" | "phone")[] = [];
  if (!name.trim()) out.push("name");
  if (!p.slug || !SLUG_RE.test(p.slug)) out.push("slug");
  if (p.subjects.length === 0) out.push("subjects");
  if (p.classes.length === 0) out.push("classes");
  if (!p.area.trim()) out.push("area");
  if (!p.enquiry_phone || !/^[6-9]\d{9}$/.test(p.enquiry_phone)) out.push("phone");
  return out;
}

/** How complete the profile is, 0–100, to nudge tutors to fill more in. */
export function profileCompleteness(p: TutorProfile): number {
  const checks = [
    !!p.photo_url,
    p.headline.trim().length >= 10,
    p.bio.trim().length >= 60,
    p.experience_years !== null,
    !!p.qualifications.trim(),
    p.subjects.length > 0,
    p.classes.length > 0,
    p.boards.length > 0,
    p.languages.length > 0,
    p.strengths.length > 0,
    !!p.strengths_note.trim(),
    p.modes.length > 0,
    !!p.area.trim(),
    !!p.timings.trim(),
    p.fee_from !== null,
    !!p.achievements.trim(),
    !!p.enquiry_phone,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

/** "₹1,500 – ₹2,500" / "From ₹1,500" / "" */
export function feeRange(from: number | null, to: number | null, rupees: (n: number) => string, fromWord: string): string {
  if (from !== null && to !== null && to > from) return `${rupees(from)} – ${rupees(to)}`;
  if (from !== null) return `${fromWord} ${rupees(from)}`;
  if (to !== null) return rupees(to);
  return "";
}

/** Public URL prefix of our own profile-photos bucket. */
export const photoBase = (supabaseUrl: string) => `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/profile-photos/`;

/**
 * The storage path ("<folder>/<file>") of a photo URL, but only if it's in our own bucket.
 * Anything else (another site, odd characters) returns null and is never saved or deleted.
 */
export function photoPathFromUrl(url: string | null | undefined, supabaseUrl: string): string | null {
  if (!url) return null;
  const base = photoBase(supabaseUrl);
  if (!url.startsWith(base)) return null;
  const path = url.slice(base.length);
  return /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(path) ? path : null;
}

/** The most useful things still missing from a page, in the order parents care about. */
export function nextProfileSteps(p: TutorProfile): ("photo" | "headline" | "strengths" | "fees" | "timings" | "achievements")[] {
  const out: ("photo" | "headline" | "strengths" | "fees" | "timings" | "achievements")[] = [];
  if (!p.photo_url) out.push("photo");
  if (p.headline.trim().length < 10) out.push("headline");
  if (!p.strengths.length) out.push("strengths");
  if (p.fee_from === null) out.push("fees");
  if (!p.timings.trim()) out.push("timings");
  if (!p.achievements.trim()) out.push("achievements");
  return out;
}
