/**
 * Bengaluru areas parents and tutors pick from (stored in the database's `societies` list, which now
 * holds areas; see drizzle/seed/0031_areas.sql). School areas use the same spellings, and search treats a
 * tutor as "near" a school, or "based in" an area, when the names match. Tutors can still type others.
 *
 * Keep this list and the data file in step: src/test/areas.test.ts checks they match.
 */
export const AREA_LIST: { name: string; aliases: string[] }[] = [
  // Central
  { name: "MG Road", aliases: ["Mahatma Gandhi Road", "Brigade Road", "Residency Road", "Ashok Nagar"] },
  { name: "Richmond Town", aliases: ["Richmond Road", "Langford Town"] },
  { name: "Shivajinagar", aliases: ["Shivaji Nagar", "Cunningham Road"] },
  { name: "Vasanth Nagar", aliases: ["Vasanthnagar", "Palace Road"] },
  { name: "Ulsoor", aliases: ["Halasuru"] },
  { name: "Frazer Town", aliases: ["Pulikeshi Nagar"] },
  { name: "Cooke Town", aliases: [] },
  { name: "Richards Town", aliases: [] },
  { name: "Sadashivanagar", aliases: ["Sadashiva Nagar", "Sadashivnagar", "RMV Extension"] },
  { name: "Malleshwaram", aliases: ["Malleswaram"] },
  // East
  { name: "Indiranagar", aliases: ["Indira Nagar", "HAL 2nd Stage", "HAL II Stage"] },
  { name: "Domlur", aliases: [] },
  { name: "CV Raman Nagar", aliases: ["C V Raman Nagar"] },
  { name: "Koramangala", aliases: [] },
  { name: "HSR Layout", aliases: ["HSR"] },
  { name: "BTM Layout", aliases: ["BTM"] },
  { name: "Bellandur", aliases: ["Kadubeesanahalli", "Devarabisanahalli"] },
  { name: "Sarjapur Road", aliases: ["Sarjapura Road", "Kaikondrahalli", "Carmelaram", "Dommasandra", "Choodasandra"] },
  { name: "Harlur", aliases: ["Haralur", "Kasavanahalli"] },
  { name: "Marathahalli", aliases: ["Munnekolala"] },
  { name: "Whitefield", aliases: ["ITPL", "Kadugodi", "Hope Farm"] },
  { name: "Varthur", aliases: ["Gunjur"] },
  { name: "Brookefield", aliases: ["Brookfield", "Kundalahalli"] },
  { name: "Mahadevapura", aliases: [] },
  { name: "Hoodi", aliases: [] },
  { name: "KR Puram", aliases: ["K R Puram", "Krishnarajapuram"] },
  // North-east / North
  { name: "Banaswadi", aliases: [] },
  { name: "Kalyan Nagar", aliases: ["HRBR Layout", "HRBR"] },
  { name: "Kammanahalli", aliases: [] },
  { name: "Hennur", aliases: ["Hennur Road"] },
  { name: "Thanisandra", aliases: [] },
  { name: "Hebbal", aliases: [] },
  { name: "RT Nagar", aliases: ["R T Nagar"] },
  { name: "Sahakar Nagar", aliases: ["Sahakarnagar"] },
  { name: "Yelahanka", aliases: ["Yelahanka New Town"] },
  { name: "Yeshwanthpur", aliases: ["Yeshwantpur"] },
  // West
  { name: "Rajajinagar", aliases: [] },
  { name: "Basaveshwaranagar", aliases: ["Basaveshwara Nagar"] },
  { name: "Vijayanagar", aliases: ["Vijaya Nagar"] },
  { name: "Nagarbhavi", aliases: [] },
  { name: "Rajarajeshwari Nagar", aliases: ["RR Nagar"] },
  // South
  { name: "Jayanagar", aliases: [] },
  { name: "JP Nagar", aliases: ["J P Nagar", "Jayaprakash Nagar"] },
  { name: "Banashankari", aliases: ["BSK"] },
  { name: "Basavanagudi", aliases: [] },
  { name: "Padmanabhanagar", aliases: ["Padmanabha Nagar"] },
  { name: "Kumaraswamy Layout", aliases: [] },
  { name: "Uttarahalli", aliases: [] },
  { name: "Kanakapura Road", aliases: [] },
  { name: "Bannerghatta Road", aliases: ["BG Road", "Hulimavu"] },
  { name: "Begur", aliases: ["Hongasandra"] },
  { name: "Electronic City", aliases: ["E City"] },
];

export const AREAS = AREA_LIST.map((a) => a.name);

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const LOOKUP = new Map<string, string>();
for (const a of AREA_LIST) {
  LOOKUP.set(key(a.name), a.name);
  for (const x of a.aliases) LOOKUP.set(key(x), a.name);
}

/** "koramangala", "Halasuru", "BSK" → "Koramangala", "Ulsoor", "Banashankari". Anything else stays as typed. */
export function canonicalArea(typed: string): string {
  const t = typed.trim();
  return LOOKUP.get(key(t)) ?? t;
}

/** URL-safe slug, matching the data file: "JP Nagar" → "jp-nagar". */
export const areaSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
