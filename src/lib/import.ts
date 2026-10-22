import { cleanPhone, isValidPhone } from "./format";

/** One line of a pasted / uploaded student list, after parsing. */
export interface ImportRow {
  line: number; // 1-based line number in the original text
  name: string;
  parent: string;
  phone: string;
  fee: number | null;
  subjects: string[];
  error: string | null; // why this row can't be imported
  duplicate: boolean; // already in FeeBook, or earlier in the same list
}

type Field = "name" | "parent" | "phone" | "fee" | "subjects";

const HEADER_WORDS: [Field, RegExp][] = [
  ["parent", /parent|father|mother|guardian/i],
  ["phone", /phone|mobile|whats ?app|number|contact|no\.?$/i],
  ["fee", /fee|amount|rs|₹|monthly/i],
  ["subjects", /subject|class|course/i],
  ["name", /name|student/i],
];

const PHONE_RE = /(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}/;

/** Split one line into cells: tabs (Excel / Sheets), then commas, semicolons or pipes, respecting "quotes". */
function splitCells(line: string): string[] | null {
  const sep = line.includes("\t") ? "\t" : /[,;|]/.test(line) ? (line.match(/[,;|]/)![0] as string) : null;
  if (!sep) return null;
  const cells: string[] = [];
  let cur = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === sep && !quoted) {
      cells.push(cur);
      cur = "";
    } else cur += ch;
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

const isPhoneCell = (c: string) => isValidPhone(cleanPhone(c));
function feeFrom(c: string): number | null {
  const t = c.replace(/₹|rs\.?|inr|\/-|per month|pm|\s/gi, "").replace(/,/g, "");
  if (!/^\d{2,6}(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t));
}

/** Work out which column holds what, from a header row like "Name, Parent, Phone, Fee". */
function headerMap(cells: string[]): Field[] | null {
  if (cells.some((c) => isPhoneCell(c) || feeFrom(c) !== null)) return null;
  const fields = cells.map((c) => HEADER_WORDS.find(([, re]) => re.test(c))?.[0] ?? null);
  return fields.includes("name") && fields.includes("phone") ? (fields as Field[]) : null;
}

/**
 * Parses a student list the way tutors actually keep them:
 * pasted from Excel / Google Sheets, a CSV file, or typed lines like "Riya Sharma, Mrs Sharma, 98765 43210, 1500"
 * or "Riya 9876543210 ₹1500". Columns can be in any order when there's a header row.
 */
export function parseStudentList(
  text: string,
  opts: { defaultFee: number | null; existing: { name: string; parent_phone: string }[] },
): ImportRow[] {
  const lines = text.replace(/\r/g, "").split("\n");
  const seen = new Set(opts.existing.map((s) => key(s.name, s.parent_phone)));
  let header: Field[] | null = null;
  const rows: ImportRow[] = [];

  lines.forEach((raw, i) => {
    // "2,500" is an amount, not two columns: drop thousands separators first. Only on typed lines:
    // columns separated by ", " ("Riya, 98765 43210, 2,500"), or lines whose only commas are inside
    // numbers ("Kiran 9988776655 ₹2,500"). Plain CSV files use bare commas between columns
    // ("Riya,9876543210,500"), and their formatted amounts come quoted ("2,500").
    // The left part must be 1-3 digits, so a phone number next to a fee is never joined up.
    const trimmed = raw.trim();
    const typed = /,\s/.test(trimmed) || !/(?:^|\D),|,(?:\D|$)/.test(trimmed);
    const line = typed ? trimmed.replace(/(?<![\d,])(\d{1,3})((?:,\d{2})*,\d{3})(?!\d)/g, (_, a: string, b: string) => a + b.replace(/,/g, "")) : trimmed;
    if (!line) return;
    const cells = splitCells(line);
    if (rows.length === 0 && header === null && cells) {
      const h = headerMap(cells);
      if (h) {
        header = h;
        return;
      }
    }

    let name = "";
    let parent = "";
    let phone = "";
    let fee: number | null = null;
    let subjects: string[] = [];

    if (cells && header) {
      header.forEach((f, idx) => {
        const v = cells[idx] ?? "";
        if (!v || !f) return;
        if (f === "name") name = v;
        else if (f === "parent") parent = v;
        else if (f === "phone") phone = cleanPhone(v);
        else if (f === "fee") fee = feeFrom(v);
        else if (f === "subjects") subjects = v.split(/[/&+]|\band\b/i).map((s) => s.trim()).filter(Boolean);
      });
    } else if (cells) {
      const texts: string[] = [];
      for (const c of cells) {
        if (!c) continue;
        if (!phone && isPhoneCell(c)) phone = cleanPhone(c);
        else if (fee === null && feeFrom(c) !== null) fee = feeFrom(c);
        else texts.push(c);
      }
      [name = "", parent = ""] = texts;
      subjects = texts.slice(2).flatMap((t) => t.split(/[/&+]/)).map((s) => s.trim()).filter(Boolean);
    } else {
      // Free text: "Riya Sharma 98765 43210 1500"
      let rest = line;
      const m = rest.match(PHONE_RE);
      if (m) {
        phone = cleanPhone(m[0]);
        rest = rest.replace(m[0], " ");
      }
      // The fee is the last amount on the line, so "Class 10" in a name isn't read as ₹10.
      const amounts = [...rest.matchAll(/(?:₹|rs\.?\s?)?\b\d{2,6}(?:,\d{3})*\b(?:\s?\/-)?/gi)];
      const f = amounts.at(-1);
      if (f && feeFrom(f[0]) !== null) {
        fee = feeFrom(f[0]);
        rest = rest.slice(0, f.index) + " " + rest.slice(f.index! + f[0].length);
      }
      const parts = rest.split(/\s+-\s+|\s*\/\s*|\s*:\s*/).map((s) => s.trim()).filter(Boolean);
      name = (parts[0] ?? "").replace(/\s+/g, " ");
      parent = parts[1] ?? "";
    }

    name = name.replace(/^\d+[.)]\s*/, "").trim(); // drop "1. " / "1) " numbering
    if (fee === null) fee = opts.defaultFee;

    let error: string | null = null;
    if (!name) error = "No student name";
    else if (!phone) error = "No phone number";
    else if (!isValidPhone(phone)) error = "Phone number isn't a 10-digit mobile number";
    else if (fee === null) error = "No fee. Add one, or set a default fee above";

    const k = key(name, phone);
    const duplicate = !error && seen.has(k);
    if (!error) seen.add(k);

    rows.push({ line: i + 1, name, parent, phone, fee, subjects, error, duplicate });
  });
  return rows;
}

const key = (name: string, phone: string) => `${name.toLowerCase().replace(/\s+/g, " ").trim()}|${phone}`;
