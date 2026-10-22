import { describe, expect, it } from "vitest";
import { AREAS, canonicalArea } from "@/lib/areas";

describe("launch areas", () => {
  it("snaps casual spellings to the list's spelling", () => {
    expect(canonicalArea(" koramangala ")).toBe("Koramangala");
    expect(canonicalArea("Halasuru")).toBe("Ulsoor");
    expect(canonicalArea("mg road")).toBe("MG Road");
    expect(canonicalArea("Sarjapur road")).toBe("Sarjapur Road");
    expect(canonicalArea("Malleswaram")).toBe("Malleshwaram");
  });
  it("keeps anything else as typed", () => {
    expect(canonicalArea("Koramangala 5th Block")).toBe("Koramangala 5th Block");
    expect(canonicalArea("Jayanagar")).toBe("Jayanagar");
    expect(canonicalArea("")).toBe("");
  });
  it("matches the areas used in the schools data file", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync("drizzle/seed/0030_real_schools_central_east.sql", "utf8");
    const used = [...sql.matchAll(/', '(?:\{[^}]*\})', '([^']+)', 'Bengaluru'/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(30);
    for (const a of used) expect(AREAS as readonly string[]).toContain(a);
  });
});
