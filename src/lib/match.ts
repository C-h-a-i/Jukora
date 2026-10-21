/**
 * What a parent tells us on the homepage, as it travels in the URL (/?… and /find?…).
 * Keeping it in the URL means results can be shared, bookmarked and reloaded.
 */
export const LEVELS = ["struggling", "average", "top"] as const;
export const BUDGETS = ["lt1000", "1000-2000", "2000-3500", "gt3500"] as const;
export const MODES = ["home", "centre", "online"] as const;
export type Level = (typeof LEVELS)[number];
export type Budget = (typeof BUDGETS)[number];
export type Mode = (typeof MODES)[number];

export interface MatchQuery {
  school?: string; // slug from the shared list
  society?: string; // slug from the shared list
  place?: string; // free text when the school/society isn't in our list
  placeKind?: "school" | "society";
  grade?: number; // 0 = KG, 1–12, 13 = college
  subject?: string; // normalised subject key, e.g. "maths"
  level?: Level;
  budget?: Budget;
  mode?: Mode;
}

const SLUG = /^[a-z0-9-]{2,80}$/;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

/** Parse untrusted URL search params into a clean MatchQuery (unknown values are dropped). */
export function parseMatchQuery(s: Record<string, unknown>): MatchQuery {
  const q: MatchQuery = {};
  const school = str(s["school"]).toLowerCase();
  const society = str(s["society"]).toLowerCase();
  if (SLUG.test(school)) q.school = school;
  if (SLUG.test(society)) q.society = society;
  const place = str(s["place"]).replace(/\s+/g, " ").slice(0, 100);
  if (place.length >= 2 && !q.school && !q.society) {
    q.place = place;
    q.placeKind = str(s["placeKind"]) === "society" ? "society" : "school";
  }
  const grade = Number(str(s["grade"]));
  if (str(s["grade"]) !== "" && Number.isInteger(grade) && grade >= 0 && grade <= 13) q.grade = grade;
  const subject = str(s["subject"]).toLowerCase();
  if (/^[a-z0-9_]{2,40}$/.test(subject)) q.subject = subject;
  const level = str(s["level"]);
  if ((LEVELS as readonly string[]).includes(level)) q.level = level as Level;
  const budget = str(s["budget"]);
  if ((BUDGETS as readonly string[]).includes(budget)) q.budget = budget as Budget;
  const mode = str(s["mode"]);
  if ((MODES as readonly string[]).includes(mode)) q.mode = mode as Mode;
  return q;
}

/** Monthly fee range in rupees for a budget choice. */
export function budgetRange(b: Budget | undefined): [number | null, number | null] {
  switch (b) {
    case "lt1000":
      return [null, 1000];
    case "1000-2000":
      return [1000, 2000];
    case "2000-3500":
      return [2000, 3500];
    case "gt3500":
      return [3500, null];
    default:
      return [null, null];
  }
}

/** Tutor strengths that suit each level (used for ranking and the "Best for" label). */
export const LEVEL_STRENGTHS: Record<Level, string[]> = {
  struggling: ["turnaround", "basics", "attention", "homework"],
  average: ["basics", "boards_prep", "homework", "attention"],
  top: ["toppers", "competitive", "boards_prep"],
};
