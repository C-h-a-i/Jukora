import type { Dict } from "./i18n";
import type { Lang } from "./lang";
import type { MatchQuery } from "./match";
import { subjectLabel } from "./subjects";

export function gradeLabel(t: Dict, g: number | undefined): string {
  if (g === undefined) return "";
  return g === 0 ? t.find.kg : g === 13 ? t.find.college : t.find.classN(g);
}

export type ChipKey = "place" | "grade" | "subject" | "level" | "budget" | "mode";

/** Each answer the parent gave, as a removable chip. */
export function filterChips(t: Dict, lang: Lang, q: MatchQuery, placeName?: string | null): { key: ChipKey; label: string }[] {
  const chips: { key: ChipKey; label: string }[] = [];
  const place = placeName ?? q.place ?? q.school ?? q.society;
  if (place) chips.push({ key: "place", label: place });
  if (q.grade !== undefined) chips.push({ key: "grade", label: gradeLabel(t, q.grade) });
  if (q.subject) chips.push({ key: "subject", label: subjectLabel(q.subject, lang) });
  if (q.level) chips.push({ key: "level", label: t.find.levels[q.level]?.[0] ?? q.level });
  if (q.budget) chips.push({ key: "budget", label: t.find.budgets[q.budget] ?? q.budget });
  if (q.mode) chips.push({ key: "mode", label: t.find.modes[q.mode] ?? q.mode });
  return chips;
}

export function withoutChip(q: MatchQuery, key: ChipKey): MatchQuery {
  const next = { ...q };
  if (key === "place") {
    delete next.school;
    delete next.society;
    delete next.place;
    delete next.placeKind;
  } else delete next[key];
  return next;
}


/** "class-10" → 10, "class-kg" → 0, "class-college" → 13 */
export function parseClassParam(s: string): number | null {
  const m = /^class-(kg|college|[1-9]|1[0-2])$/.exec(s);
  if (!m) return null;
  return m[1] === "kg" ? 0 : m[1] === "college" ? 13 : Number(m[1]);
}
