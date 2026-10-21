import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gradeToClassBand, normalizeSubject, SUBJECT_ALIASES, SUBJECT_LABELS } from "@/lib/subjects";

describe("subjects", () => {
  it("normalises common spellings", () => {
    expect(normalizeSubject("Mathematics")).toBe("maths");
    expect(normalizeSubject("  MATHS ")).toBe("maths");
    expect(normalizeSubject("Social Studies")).toBe("social_science");
    expect(normalizeSubject("S.S.T")).toBe("s_s_t");
    expect(normalizeSubject("Computer Applications")).toBe("computer_science");
    expect(normalizeSubject("Carnatic Music")).toBe("carnatic_music");
    expect(normalizeSubject("")).toBeNull();
  });
  it("matches the SQL normalize_subject() aliases exactly", () => {
    const sql = readFileSync("drizzle/migrations/0014_places_and_subjects.sql", "utf8");
    const fromSql: Record<string, string[]> = {};
    for (const m of sql.matchAll(/when k in \(([^)]*)\) then '([a-z_]+)'/g)) {
      fromSql[m[2]!] = [...m[1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]!);
    }
    expect(fromSql).toEqual(SUBJECT_ALIASES);
  });
  it("labels every subject in every language", () => {
    for (const lang of ["en", "kn", "hi"] as const) for (const k of Object.keys(SUBJECT_ALIASES)) expect(SUBJECT_LABELS[lang][k]).toBeTruthy();
  });
  it("maps grades to tutor class bands", () => {
    expect([0, 3, 7, 10, 11, 13].map(gradeToClassBand)).toEqual(["kg", "1-5", "6-8", "9-10", "11-12", "college"]);
  });
});
