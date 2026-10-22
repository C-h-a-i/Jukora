/**
 * The areas FeeBook is launching in, spelled exactly as in the schools list
 * (drizzle/seed/0030_real_schools_central_east.sql). Search treats a tutor as "near" a school
 * when their area matches the school's area, so tutors are offered these names first.
 * Tutors can still type any other area.
 */
export const AREAS = [
  "Indiranagar",
  "Domlur",
  "Ulsoor",
  "MG Road",
  "Richmond Town",
  "Shivajinagar",
  "Vasanth Nagar",
  "Frazer Town",
  "Cooke Town",
  "Richards Town",
  "Koramangala",
  "Whitefield",
  "Marathahalli",
  "Varthur",
  "Sarjapur Road",
  "Bellandur",
  "Sadashivanagar",
  "Malleshwaram",
] as const;

/** "koramangala", "Halasuru", "mg road" → "Koramangala", "Ulsoor", "MG Road": the list's spelling when the typed area is one of them. */
export function canonicalArea(typed: string): string {
  const t = typed.trim();
  const k = t.toLowerCase().replace(/[^a-z]/g, "");
  if (!k) return t;
  const alt: Record<string, string> = { halasuru: "Ulsoor", malleswaram: "Malleshwaram", sadashivnagar: "Sadashivanagar", indranagar: "Indiranagar", mgroad: "MG Road" };
  for (const [a, name] of Object.entries(alt)) if (k === a) return name;
  const hit = AREAS.find((a) => k === a.toLowerCase().replace(/[^a-z]/g, ""));
  return hit ?? t;
}
