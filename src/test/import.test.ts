import { describe, expect, it } from "vitest";
import { parseStudentList } from "@/lib/import";

const parse = (t: string, defaultFee: number | null = null, existing: { name: string; parent_phone: string }[] = []) =>
  parseStudentList(t, { defaultFee, existing });

describe("student list import", () => {
  it("reads rows copied from Excel / Google Sheets with a header in any order", () => {
    const r = parse("Phone\tStudent Name\tFees\tParent\n98765 43210\tRiya Sharma\t1,500\tMrs Sharma\n+91 91234 56789\tArjun\t₹2000\tMr Rao");
    expect(r.map((x) => [x.name, x.parent, x.phone, x.fee, x.error])).toEqual([
      ["Riya Sharma", "Mrs Sharma", "9876543210", 1500, null],
      ["Arjun", "Mr Rao", "9123456789", 2000, null],
    ]);
  });
  it("reads plain CSV files with 3-digit fees (bare commas are columns, not thousands)", () => {
    const r = [...parse("Riya,Mrs Sharma,9876543210,500,Maths"), ...parse("Name,Phone,Fee\nArjun,9123456789,800")];
    expect(r.map((x) => [x.name, x.phone, x.fee, x.error])).toEqual([
      ["Riya", "9876543210", 500, null],
      ["Arjun", "9123456789", 800, null],
    ]);
    expect(parse('Kiran,9988776655,"2,500"')[0]!.fee).toBe(2500);
    expect(parse("Kiran, 9988776655, 2,500")[0]!.fee).toBe(2500);
  });
  it("reads comma lines without a header, in any order", () => {
    const r = parse("Riya Sharma, Mrs Sharma, 9876543210, 1500\n1200, 9123456789, Arjun Rao");
    expect(r.map((x) => [x.name, x.parent, x.phone, x.fee])).toEqual([
      ["Riya Sharma", "Mrs Sharma", "9876543210", 1500],
      ["Arjun Rao", "", "9123456789", 1200],
    ]);
  });
  it("reads free-typed lines and numbered lists", () => {
    const r = parse("1. Riya Sharma 98765 43210 Rs 1500\n2) Kiran - Mrs K 9988776655 ₹2,500/-\nAarav Class 10 9876501234 1800");
    expect(r.map((x) => [x.name, x.parent, x.phone, x.fee])).toEqual([
      ["Riya Sharma", "", "9876543210", 1500],
      ["Kiran", "Mrs K", "9988776655", 2500],
      ["Aarav Class 10", "", "9876501234", 1800],
    ]);
  });
  it("uses the default fee when a line has none", () => {
    expect(parse("Riya, 9876543210", 1000)[0]!.fee).toBe(1000);
    expect(parse("Riya, 9876543210")[0]!.error).toMatch(/No fee/);
  });
  it("flags bad rows and duplicates", () => {
    const r = parse("Riya, 12345, 1000\nArjun, 9123456789, 1000\narjun , 9123456789, 1000\nKiran, 9988776655, 900", null, [
      { name: "Kiran", parent_phone: "9988776655" },
    ]);
    expect(r[0]!.error).toMatch(/No phone|10-digit/);
    expect(r.map((x) => x.duplicate)).toEqual([false, false, true, true]);
  });
  it("handles quoted CSV cells with commas", () => {
    const r = parse('name,parent,phone,fee\n"Sharma, Riya",Mrs Sharma,9876543210,1500');
    expect(r[0]!.name).toBe("Sharma, Riya");
  });
});
