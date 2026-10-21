import { describe, expect, it } from "vitest";
import { fetchAllPages } from "@/lib/paging";

// A fake table that, like Supabase, returns at most 1,000 rows per request.
function fakeTable(n: number, cap = 1000) {
  const rows = Array.from({ length: n }, (_, i) => ({ id: i }));
  const calls: [number, number][] = [];
  const fetchPage = async (from: number, to: number) => {
    calls.push([from, to]);
    return { data: rows.slice(from, Math.min(to + 1, from + cap)), error: null };
  };
  return { fetchPage, calls };
}

describe("fetchAllPages", () => {
  it("gets every row past the 1,000-row cap", async () => {
    const t = fakeTable(2500);
    const got = await fetchAllPages(t.fetchPage);
    expect(got).toHaveLength(2500);
    expect(new Set(got.map((r) => r.id)).size).toBe(2500);
    expect(t.calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
  });
  it("handles exact multiples and empty tables", async () => {
    expect(await fetchAllPages(fakeTable(1000).fetchPage)).toHaveLength(1000);
    expect(await fetchAllPages(fakeTable(0).fetchPage)).toHaveLength(0);
  });
  it("stops at one request for small tables", async () => {
    const t = fakeTable(12);
    await fetchAllPages(t.fetchPage);
    expect(t.calls).toHaveLength(1);
  });
  it("throws on errors instead of returning partial data", async () => {
    let n = 0;
    const bad = async () => (n++ === 0 ? { data: Array(1000).fill({}), error: null } : { data: null, error: new Error("boom") });
    await expect(fetchAllPages(bad)).rejects.toThrow("boom");
  });
});
