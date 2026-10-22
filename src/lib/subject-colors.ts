import { normalizeSubject } from "./subjects";

/**
 * Subject "line colours", like Tokyo metro lines: each subject keeps one colour everywhere.
 * Always show the subject name next to the colour (never colour alone).
 */
export type LineColor = "yuzu" | "matcha" | "asagi" | "sakura" | "kuri" | "ai" | "fuji" | "ink";

const MAP: Record<string, LineColor> = {
  maths: "yuzu",
  accountancy: "yuzu",
  economics: "yuzu",
  business_studies: "yuzu",
  science: "matcha",
  physics: "matcha",
  chemistry: "matcha",
  biology: "matcha",
  english: "asagi",
  kannada: "sakura",
  hindi: "sakura",
  sanskrit: "sakura",
  french: "sakura",
  social_science: "kuri",
  computer_science: "ai",
  all_subjects: "ink",
};

export function subjectColor(subject: string | null | undefined): LineColor {
  const k = normalizeSubject(subject);
  return (k && MAP[k]) || "fuji";
}

/** Solid block classes (background + AA-passing text) for a line colour. */
export const LINE_BLOCK: Record<LineColor, string> = {
  yuzu: "bg-yuzu-block text-on-light",
  matcha: "bg-matcha-block text-on-light",
  asagi: "bg-asagi-block text-on-light",
  sakura: "bg-sakura-block text-on-light",
  kuri: "bg-kuri-block text-paper",
  ai: "bg-ai-block text-paper",
  fuji: "bg-fuji-block text-paper",
  ink: "bg-ink text-paper",
};

/** Left-edge stripe class for cards. */
export const LINE_EDGE: Record<LineColor, string> = {
  yuzu: "border-l-yuzu-block",
  matcha: "border-l-matcha-block",
  asagi: "border-l-asagi-block",
  sakura: "border-l-sakura-block",
  kuri: "border-l-kuri-block",
  ai: "border-l-ai-block",
  fuji: "border-l-fuji-block",
  ink: "border-l-ink",
};
