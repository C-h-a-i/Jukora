import { describe, expect, it } from "vitest";
import { DICT, getT, loadLang, setUILang } from "@/lib/i18n";

describe("languages load on demand", () => {
  it("starts with only English, then loads Kannada and Hindi when picked", async () => {
    expect(DICT.en.signIn).toBe("Sign in");
    setUILang("kn");
    await loadLang("kn");
    await new Promise((r) => setTimeout(r, 0));
    expect(getT().signIn).toBe(DICT.kn!.signIn);
    expect(getT().signIn).not.toBe("Sign in");
    setUILang("hi");
    await loadLang("hi");
    await new Promise((r) => setTimeout(r, 0));
    expect(getT().signIn).toBe(DICT.hi!.signIn);
    setUILang("en");
    await new Promise((r) => setTimeout(r, 0));
    expect(getT().signIn).toBe("Sign in");
  });

  it("Kannada and Hindi have every key English has", async () => {
    const [kn, hi] = await Promise.all([loadLang("kn"), loadLang("hi")]);
    for (const d of [kn, hi]) expect(Object.keys(d).sort()).toEqual(Object.keys(DICT.en).sort());
  });
});
