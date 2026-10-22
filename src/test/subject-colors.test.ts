import { describe, expect, it } from "vitest";
import { subjectColor } from "@/lib/subject-colors";

describe("subject line colours", () => {
  it("maths is yuzu", () => expect(subjectColor("Mathematics")).toBe("yuzu"));
  it("science is matcha", () => expect(subjectColor("physics")).toBe("matcha"));
  it("english is asagi", () => expect(subjectColor("English")).toBe("asagi"));
  it("languages are sakura", () => {
    expect(subjectColor("kannada")).toBe("sakura");
    expect(subjectColor("hindi")).toBe("sakura");
  });
  it("social science is kuri", () => expect(subjectColor("SST")).toBe("kuri"));
  it("computer science is ai", () => expect(subjectColor("coding")).toBe("ai"));
  it("all subjects is ink", () => expect(subjectColor("all subjects")).toBe("ink"));
});
