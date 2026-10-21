import { describe, expect, it } from "vitest";
import { cleanSlug, EMPTY_PROFILE, feeRange, missingForPublish, profileCompleteness, SLUG_RE, suggestSlug } from "@/lib/profile";
import { DICT } from "@/lib/i18n";
import { rupees } from "@/lib/format";

describe("tutor profile", () => {
  it("suggests a clean link from name and subject", () => {
    expect(suggestSlug("Anita Ma'am", "Maths")).toBe("anita-maths");
    expect(suggestSlug("Mr. Rajesh Kumar", "Computer Science")).toBe("rajesh-computer-science");
    expect(suggestSlug("ಅನಿತಾ", "Maths")).toBe("tutor-maths");
    expect(SLUG_RE.test(suggestSlug("Dr. Priya", "Physics"))).toBe(true);
  });
  it("cleans typed links", () => {
    expect(cleanSlug("  Anita Maths!! Jayanagar ")).toBe("anita-maths-jayanagar");
    expect(cleanSlug("--a--b--")).toBe("a-b");
    expect(SLUG_RE.test("ab")).toBe(false);
    expect(SLUG_RE.test("anita-maths")).toBe(true);
    expect(SLUG_RE.test("-anita")).toBe(false);
  });
  it("lists what's missing before publishing", () => {
    expect(missingForPublish(EMPTY_PROFILE, "")).toEqual(["name", "slug", "subjects", "classes", "area", "phone"]);
    const ready = { ...EMPTY_PROFILE, slug: "anita-maths", subjects: ["Maths"], classes: ["9-10"], area: "Jayanagar", enquiry_phone: "9876543210" };
    expect(missingForPublish(ready, "Anita")).toEqual([]);
    expect(missingForPublish({ ...ready, enquiry_phone: "12345" }, "Anita")).toEqual(["phone"]);
  });
  it("scores completeness", () => {
    expect(profileCompleteness(EMPTY_PROFILE)).toBe(0);
    expect(profileCompleteness({ ...EMPTY_PROFILE, subjects: ["Maths"], classes: ["9-10"] })).toBeGreaterThan(0);
  });
  it("formats fee ranges", () => {
    expect(feeRange(1500, 2500, rupees, "From")).toBe("₹1,500 – ₹2,500");
    expect(feeRange(1500, null, rupees, "From")).toBe("From ₹1,500");
    expect(feeRange(null, null, rupees, "From")).toBe("");
  });
  it("has every strength, class and mode labelled in all languages", () => {
    for (const lang of ["en", "kn", "hi"] as const) {
      const pf = DICT[lang].pf;
      for (const k of ["turnaround", "basics", "toppers", "boards_prep", "competitive", "attention", "homework", "young"]) expect(pf.strengthLabels[k]).toHaveLength(2);
      for (const k of ["kg", "1-5", "6-8", "9-10", "11-12", "college"]) expect(pf.classLabels[k]).toBeTruthy();
      for (const k of ["student_home", "tutor_home", "centre", "online"]) expect(pf.modeLabels[k]).toBeTruthy();
    }
  });
});
