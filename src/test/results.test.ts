import { describe, expect, it } from "vitest";
import { DICT, loadLang } from "@/lib/i18n";
import { beforeAll } from "vitest";

beforeAll(async () => {
  await Promise.all([loadLang("kn"), loadLang("hi")]);
});
import { filterChips, parseClassParam, withoutChip } from "@/lib/filters";
import { searchArgs, type TutorCard } from "@/lib/search";
import { SHORTLIST_MAX, toggleIn } from "@/lib/shortlist";
import { sitemapXml } from "@/lib/sitemap";
import { enquiryText, reasonText } from "@/components/TutorResults";

const card = (slug: string, extra: Partial<TutorCard> = {}): TutorCard => ({
  slug, name: "Asha Rao", photo_url: null, headline: "", subjects: ["Maths"], classes: ["9-10"], boards: [], modes: [],
  area: "Jayanagar", fee_from: 1500, fee_to: null, experience_years: 5, strengths: ["basics"], top_strength: "basics",
  enquiry_phone: "9876543210", school_count: null, society_count: null, lives_in_society: false, place_name: "DPS South",
  level_fit: [], board_match: null, near: null, completeness: 80, retention: null, missing: [], match_reason: { type: "subject" }, ...extra,
});

describe("results helpers", () => {
  it("parses class params", () => {
    expect(parseClassParam("class-10")).toBe(10);
    expect(parseClassParam("class-kg")).toBe(0);
    expect(parseClassParam("class-college")).toBe(13);
    expect(parseClassParam("class-13")).toBeNull();
    expect(parseClassParam("10")).toBeNull();
  });
  it("builds and removes filter chips", () => {
    const q = { school: "dps-south", grade: 10, subject: "maths", level: "struggling" as const, budget: "lt1000" as const };
    const chips = filterChips(DICT.en, "en", q, "DPS South");
    expect(chips.map((c) => c.label)).toEqual(["DPS South", "Class 10", "Maths", "Finding it hard", "Under ₹1,000"]);
    expect(withoutChip(q, "place")).toEqual({ grade: 10, subject: "maths", level: "struggling", budget: "lt1000" });
    expect(searchArgs(withoutChip(q, "budget"))._budget_max).toBeNull();
  });
  it("shortlist caps at 3 and toggles", () => {
    let list: TutorCard[] = [];
    for (const s of ["a", "b", "c"]) list = toggleIn(list, card(s))!;
    expect(list).toHaveLength(SHORTLIST_MAX);
    expect(toggleIn(list, card("d"))).toBeNull();
    expect(toggleIn(list, card("b"))!.map((c) => c.slug)).toEqual(["a", "c"]);
  });
  it("labels verified vs self-reported reasons", () => {
    expect(reasonText(DICT.en, card("a", { match_reason: { type: "school", count: 4, name: "DPS South" } }))).toEqual({
      text: "Teaches 4 students from DPS South", verified: true,
    });
    expect(reasonText(DICT.en, card("a", { match_reason: { type: "lives_in_society", name: "Sobha" } })).verified).toBe(false);
    expect(reasonText(DICT.kn!, card("a", { match_reason: { type: "level", strength: "basics" } })).text).toContain("ಮಟ್ಟ");
  });
  it("pre-fills the WhatsApp enquiry", () => {
    expect(enquiryText(DICT.en, "en", card("a"), { subject: "maths", grade: 10 })).toBe(
      "Hi Asha Rao, I found you on Jukora. I'm looking for tuition for my child (Maths, Class 10, DPS South). Are you available?",
    );
  });
  it("escapes sitemap urls", () => {
    const xml = sitemapXml([{ path: "/t/a&b", lastmod: "2026-10-01T00:00:00Z" }]);
    expect(xml).toContain("<loc>https://jukora.in/t/a&amp;b</loc><lastmod>2026-10-01</lastmod>");
  });
});

import { EMPTY_PROFILE, bestForLevels, nextProfileSteps } from "@/lib/profile";
describe("tutor page helpers", () => {
  it("lists next steps in priority order", () => {
    expect(nextProfileSteps(EMPTY_PROFILE)).toEqual(["photo", "headline", "strengths", "fees", "timings", "achievements"]);
    expect(nextProfileSteps({ ...EMPTY_PROFILE, photo_url: "x", headline: "Maths for Class 10", fee_from: 1000 })).toEqual(["strengths", "timings", "achievements"]);
  });
  it("derives Best for from strengths", () => {
    expect(bestForLevels(["turnaround", "toppers"])).toEqual(["struggling", "top"]);
    expect(bestForLevels([])).toEqual([]);
  });
});

import { reviewHoldReason } from "@/lib/reviews";
describe("review hold rule", () => {
  it("matches the SQL rule for phones and links", () => {
    expect(reviewHoldReason("Call me on 98450 12345")).toBe("phone");
    expect(reviewHoldReason("see www.example.com")).toBe("link");
    expect(reviewHoldReason("msg me wa.me/919845012345")).toBe("phone");
    expect(reviewHoldReason("Marks went from 45 to 78 in 2025")).toBeNull();
    expect(reviewHoldReason("Very patient teacher.")).toBeNull();
  });
});
