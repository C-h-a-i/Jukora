import { describe, expect, it } from "vitest";
import { budgetRange, parseMatchQuery } from "@/lib/match";

describe("parent search query", () => {
  it("keeps valid values", () => {
    expect(parseMatchQuery({ school: "DPS-South", grade: "10", subject: "maths", level: "struggling", budget: "1000-2000", mode: "home" })).toEqual({
      school: "dps-south", grade: 10, subject: "maths", level: "struggling", budget: "1000-2000", mode: "home",
    });
  });
  it("drops junk and unsafe values", () => {
    expect(parseMatchQuery({ school: "<script>", grade: "15", subject: "Maths; drop", level: "genius", budget: "free", mode: "moon" })).toEqual({});
    expect(parseMatchQuery({ grade: "abc" })).toEqual({});
    expect(parseMatchQuery({ grade: 0 }).grade).toBe(0);
  });
  it("uses free text only when no listed place is chosen", () => {
    expect(parseMatchQuery({ place: "  St  Mary's  ", placeKind: "society" })).toEqual({ place: "St Mary's", placeKind: "society" });
    expect(parseMatchQuery({ place: "St Mary's", school: "dps-south" })).toEqual({ school: "dps-south" });
  });
  it("turns budgets into ranges", () => {
    expect(budgetRange("lt1000")).toEqual([null, 1000]);
    expect(budgetRange("gt3500")).toEqual([3500, null]);
    expect(budgetRange(undefined)).toEqual([null, null]);
  });
});
