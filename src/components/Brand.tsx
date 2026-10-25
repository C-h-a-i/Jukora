import { Check } from "lucide-react";
import { LOGO } from "@/lib/logo";

/**
 * Jukora's logo: the lowercase wordmark with the dot of the "j" replaced by the vermilion seal and tick,
 * the same stamp that marks verified proof on tutor pages (see <Seal />). Drawn from vector data
 * (src/lib/logo.ts), so it is crisp at any size and needs no font.
 */
export function Logo({
  size = "md",
  tone = "ink",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "ink" | "light";
}) {
  const h = size === "lg" ? "h-11" : size === "sm" ? "h-6" : "h-8";
  const s = LOGO.seal;
  const k = (s.size / 24) * 0.66;
  return (
    <svg viewBox={LOGO.viewBox} className={`${h} w-auto shrink-0`} role="img" aria-label="Jukora">
      <path
        d={LOGO.word}
        className={tone === "light" ? "fill-primary-foreground" : "fill-primary"}
      />
      <g transform={`translate(${s.cx} ${s.cy}) rotate(${s.rotate})`}>
        <rect
          x={-s.size / 2}
          y={-s.size / 2}
          width={s.size}
          height={s.size}
          rx={s.size * 0.24}
          className="fill-seal"
        />
        <path
          d={LOGO.tick}
          transform={`translate(${-12 * k} ${-12 * k}) scale(${k})`}
          fill="none"
          className="stroke-seal-foreground"
          strokeWidth={3.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

/**
 * A small vermilion seal stamped on proof that comes from real records ("Teaches 4 students from …",
 * "Students stay 14 months"). Slightly rotated, like a hand-pressed stamp.
 */
export function Seal({ size = "md", className = "" }: { size?: "sm" | "md"; className?: string }) {
  const box = size === "sm" ? "size-3.5 rounded-[0.2rem]" : "size-5 rounded-[0.3rem]";
  return (
    <span
      className={`inline-grid shrink-0 -rotate-6 place-items-center bg-seal text-seal-foreground ${box} ${className}`}
      aria-hidden
    >
      <Check className={size === "sm" ? "size-2.5" : "size-3.5"} strokeWidth={3.5} />
    </span>
  );
}
