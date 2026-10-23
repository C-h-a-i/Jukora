import { describe, expect, it } from "vitest";
import { academicYear, cleanSlug, EMPTY_PROFILE, photoPathFromUrl, feeRange, missingForPublish, profileCompleteness, SLUG_RE, suggestSlug } from "@/lib/profile";
import { DICT, loadLang } from "@/lib/i18n";
import { beforeAll } from "vitest";

beforeAll(async () => {
  await Promise.all([loadLang("kn"), loadLang("hi")]);
});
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
  it("labels academic years and retention in all languages", () => {
    expect(academicYear(2026)).toBe("2026–27");
    expect(academicYear(2099)).toBe("2099–00");
    expect(DICT.en.pf.retention.avgStay(14)).toBe("Students stay 14 months on average");
    expect(DICT.en.pf.retention.reenrol(89, "2026–27")).toBe("89% came back for the 2026–27 academic year");
    for (const lang of ["kn", "hi"] as const) {
      expect(DICT[lang]!.pf.retention.avgStay(14)).toContain("14");
      expect(DICT[lang]!.pf.retention.reenrol(89, "2026–27")).toContain("89%");
    }
  });
  it("formats fee ranges", () => {
    expect(feeRange(1500, 2500, rupees, "From")).toBe("₹1,500 – ₹2,500");
    expect(feeRange(1500, null, rupees, "From")).toBe("From ₹1,500");
    expect(feeRange(null, null, rupees, "From")).toBe("");
  });
  it("has every strength, class and mode labelled in all languages", () => {
    for (const lang of ["en", "kn", "hi"] as const) {
      const pf = DICT[lang]!.pf;
      for (const k of ["turnaround", "basics", "toppers", "boards_prep", "competitive", "attention", "homework", "young"]) expect(pf.strengthLabels[k]).toHaveLength(2);
      for (const k of ["kg", "1-5", "6-8", "9-10", "11-12", "college"]) expect(pf.classLabels[k]).toBeTruthy();
      for (const k of ["student_home", "tutor_home", "centre", "online"]) expect(pf.modeLabels[k]).toBeTruthy();
    }
  });
  it("only accepts photo URLs from our own bucket", () => {
    const base = "https://abc.supabase.co";
    const own = "https://abc.supabase.co/storage/v1/object/public/profile-photos/0b9f6a2e-1111/photo-1.png";
    expect(photoPathFromUrl(own, base)).toBe("0b9f6a2e-1111/photo-1.png");
    expect(photoPathFromUrl("https://evil.com/storage/v1/object/public/profile-photos/a/b.png", base)).toBeNull();
    expect(photoPathFromUrl("https://abc.supabase.co/storage/v1/object/public/payment-proofs/a/b.png", base)).toBeNull();
    expect(photoPathFromUrl(own.replace("photo-1.png", "../../x.png"), base)).toBeNull();
    expect(photoPathFromUrl(null, base)).toBeNull();
  });
});
