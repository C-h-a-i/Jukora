import { describe, expect, it } from "vitest";
import { AREAS, AREA_LIST, areaSlug, canonicalArea } from "@/lib/areas";

describe("launch areas", () => {
  it("snaps casual spellings to the list's spelling", () => {
    expect(canonicalArea(" koramangala ")).toBe("Koramangala");
    expect(canonicalArea("Halasuru")).toBe("Ulsoor");
    expect(canonicalArea("mg road")).toBe("MG Road");
    expect(canonicalArea("Sarjapur road")).toBe("Sarjapur Road");
    expect(canonicalArea("Malleswaram")).toBe("Malleshwaram");
    expect(canonicalArea("BSK")).toBe("Banashankari");
    expect(canonicalArea("j p nagar")).toBe("JP Nagar");
    expect(canonicalArea("HRBR Layout")).toBe("Kalyan Nagar");
  });
  it("keeps anything else as typed", () => {
    expect(canonicalArea("Koramangala 5th Block")).toBe("Koramangala 5th Block");
    expect(canonicalArea("Sanjay Nagar")).toBe("Sanjay Nagar");
    expect(canonicalArea("")).toBe("");
  });
  it("matches the areas used in the schools data file", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync("drizzle/seed/0030_real_schools_central_east.sql", "utf8");
    const used = [...sql.matchAll(/', '(?:\{[^}]*\})', '([^']+)', 'Bengaluru'/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(30);
    for (const a of used) expect(AREAS as readonly string[]).toContain(a);
  });
  it("matches the areas data file exactly, with unique names, aliases and slugs", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync("drizzle/seed/0031_areas.sql", "utf8");
    const rows = [...sql.matchAll(/^ {2}\('([^']+)', '([a-z0-9-]+)',/gm)].map((m) => [m[1], m[2]]);
    expect(rows.map((r) => r[0])).toEqual(AREAS);
    expect(rows.map((r) => r[1])).toEqual(AREA_LIST.map((a) => areaSlug(a.name)));
    expect(AREAS.length).toBeGreaterThanOrEqual(50);
    // No name or alias may point at two different areas.
    const owner = new Map<string, string>();
    for (const a of AREA_LIST)
      for (const x of [a.name, ...a.aliases]) {
        const k = x.toLowerCase().replace(/[^a-z0-9]/g, "");
        expect(owner.get(k) ?? a.name).toBe(a.name);
        owner.set(k, a.name);
      }
  });
});
