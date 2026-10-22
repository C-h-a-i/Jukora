import { Check } from "lucide-react";

/**
 * Jukora's mark: a vermilion hanko (the seal a Japanese teacher stamps on checked work) with 塾, "juku",
 * Japanese for a tuition class, beside the lowercase wordmark. The seal is the brand's one bold element:
 * it also stamps verified proof on tutor pages (see <Seal />).
 */
export function Logo({ size = "md", tone = "ink" }: { size?: "sm" | "md" | "lg"; tone?: "ink" | "light" }) {
  const box = size === "lg" ? "size-10 text-[1.35rem] rounded-[0.6rem]" : size === "sm" ? "size-7 text-[0.95rem] rounded-[0.45rem]" : "size-8 text-[1.1rem] rounded-[0.5rem]";
  const word = size === "lg" ? "text-[1.85rem]" : size === "sm" ? "text-lg" : "text-[1.4rem]";
  return (
    <span className="inline-flex items-center gap-2" translate="no">
      <span
        className={`grid shrink-0 -rotate-6 place-items-center bg-seal font-display font-black leading-none text-seal-foreground shadow-[inset_0_0_0_2px_oklch(1_0_0/0.35)] ${box}`}
        aria-hidden
      >
        塾
      </span>
      <span className={`font-display font-black leading-none tracking-tight ${tone === "light" ? "text-primary-foreground" : "text-primary"} ${word}`}>
        jukora
      </span>
    </span>
  );
}

/**
 * A small vermilion seal stamped on proof that comes from real records ("Teaches 4 students from …",
 * "Students stay 14 months"). Slightly rotated, like a hand-pressed stamp.
 */
export function Seal({ size = "md", className = "" }: { size?: "sm" | "md"; className?: string }) {
  const box = size === "sm" ? "size-3.5 rounded-[0.2rem]" : "size-5 rounded-[0.3rem]";
  return (
    <span className={`inline-grid shrink-0 -rotate-6 place-items-center bg-seal text-seal-foreground ${box} ${className}`} aria-hidden>
      <Check className={size === "sm" ? "size-2.5" : "size-3.5"} strokeWidth={3.5} />
    </span>
  );
}
