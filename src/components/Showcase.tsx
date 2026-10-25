import type { ReactNode } from "react";
import { ArrowDown, Check, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";

/**
 * Building blocks for the feature showcases on the homepage and For Tutors, drawn as pages of a
 * study notebook: a contents page that lists every feature (each line jumps to its chapter), and
 * chapters that put a short promise next to a scene of the real product at work.
 */

/** `dye` is the line colour of the chapter's index tab, so a contents line and its chapter match. */
export type ContentsItem = { id: string; label: string; icon: LucideIcon; dye?: string };

/** A small index tab in a chapter's dye, like the coloured tabs stuck on a notebook's pages. */
function IndexTab({ dye, className = "" }: { dye: string; className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full border-2 border-ink ${dye} ${className}`}
      aria-hidden
    />
  );
}

/** The notebook's contents page. Lines are links; hovering one runs a highlighter across it. */
export function Contents({
  title,
  sub,
  groups,
}: {
  title: string;
  sub: string;
  groups: { title?: string; dye?: string; items: ContentsItem[] }[];
}) {
  const wide = groups.length > 1;
  return (
    <section aria-labelledby="contents-title">
      <h2 id="contents-title" className="text-balance text-3xl font-black sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 max-w-xl text-balance text-lg text-muted-foreground">{sub}</p>
      <nav
        aria-labelledby="contents-title"
        className={`card-index relative mt-6 rounded-3xl border-2 border-ink bg-card py-4 pl-8 pr-4 shadow-sticker-lg sm:py-6 sm:pl-12 sm:pr-8 ${wide ? "grid gap-x-10 gap-y-6 lg:grid-cols-3" : ""}`}
      >
        {groups.map((g, gi) => (
          <div key={gi}>
            {g.title && (
              <h3 className="mb-1 flex items-center gap-2 font-display text-lg font-black text-primary">
                {g.dye && <IndexTab dye={g.dye} className="h-3 w-6" />}
                {g.title}
              </h3>
            )}
            <ul className={wide ? "" : "sm:columns-2 sm:gap-10"}>
              {g.items.map(({ id, label, icon: Icon, dye }) => (
                <li
                  key={id}
                  className="break-inside-avoid border-b border-dashed border-ink/15 last:border-b-0"
                >
                  <a
                    href={`#${id}`}
                    className="group flex min-h-12 items-center gap-3 rounded-md py-1.5 font-bold focus-visible:outline-offset-0"
                  >
                    {dye && <IndexTab dye={dye} className="h-6 w-2" />}
                    <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                    <span className="highlighter">{label}</span>
                    <ArrowDown
                      className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </section>
  );
}

/** One feature: the promise on one side, the product scene on the other (sides alternate on wide screens). */
export function Chapter({
  id,
  title,
  sub,
  points = [],
  scene,
  flip = false,
  level = 2,
  stack: stackProp = false,
  compact = false,
  spread = false,
  icon: Icon,
}: {
  id: string;
  title: string;
  sub: string;
  points?: string[];
  scene: ReactNode;
  flip?: boolean;
  level?: 2 | 3;
  /** Text above the scene at every width (for chapters laid out side by side). */
  stack?: boolean;
  /** A lighter feature: text above a smaller scene, and on phones the text alone. */
  compact?: boolean;
  /** Once per page: the chapter laid out on a full ruled page, to break the zigzag. */
  spread?: boolean;
  /** Shown beside a compact chapter's title when it is a row in a phone list (see AlsoList). */
  icon?: LucideIcon;
}) {
  const H = level === 2 ? "h2" : "h3";
  const stack = stackProp || compact;
  // Part titles are h2 at 3-3.75rem, so chapter titles under them step down.
  const size = compact
    ? "text-lg md:text-2xl"
    : stack
      ? "text-3xl"
      : level === 3
        ? "text-2xl sm:text-3xl"
        : "text-3xl sm:text-4xl";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative grid scroll-mt-6 ${compact ? "gap-8 py-4 md:py-0" : "gap-8"} ${stack ? "content-start" : "items-center md:grid-cols-2 md:gap-14"} ${
        spread ? "-mx-4 border-y-2 border-ink bg-card px-4 py-12 sm:-mx-6 sm:px-6 md:py-16" : ""
      }`}
    >
      {spread && (
        <div className="pointer-events-none absolute inset-0 bg-ruled opacity-60" aria-hidden />
      )}
      <div
        className={`relative ${compact ? "flex gap-3 md:block" : ""} ${flip && !stack ? "md:order-2" : ""}`}
      >
        {compact && Icon && (
          <Icon className="mt-1 size-5 shrink-0 text-primary md:hidden" aria-hidden />
        )}
        <div>
          <H
            id={`${id}-title`}
            className={`text-balance font-black leading-tight ${size} [&:lang(hi)]:leading-snug [&:lang(kn)]:leading-snug`}
          >
            {title}
          </H>
          <p
            className={`max-w-lg text-pretty text-muted-foreground ${compact ? "mt-1 text-sm md:mt-3 md:text-lg" : "mt-3 text-lg"}`}
          >
            {sub}
          </p>
          {points.length > 0 && (
            <ul className={`mt-5 space-y-2.5 ${compact ? "hidden md:block" : ""}`}>
              {points.map((p) => (
                <li key={p} className="flex gap-2.5 font-bold">
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-ink bg-matcha-block text-on-light"
                    aria-hidden
                  >
                    <Check className="size-3" strokeWidth={3.5} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {/* Scenes sit on the page like stuck-in cards: alternately tilted, every other one taped. */}
      <div
        className={`relative ${compact ? "hidden md:block" : ""} ${flip && !stack ? "md:order-1" : ""} ${
          spread ? "" : flip ? "washi-tape rotate-[0.7deg]" : "-rotate-[0.7deg]"
        } motion-reduce:rotate-0`}
      >
        {scene}
      </div>
    </section>
  );
}

/**
 * Frame for a product scene, with the "Example" sticker on its corner: the names and numbers inside
 * are made up, and the frame says so. The scene stays readable by screen readers; `label` names it.
 */
export function Scene({
  label,
  children,
  className = "",
  tint = "bg-card",
  example = true,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  tint?: string;
  /** False for scenes with nothing made up in them. */
  example?: boolean;
}) {
  const { t } = useT();
  return (
    <figure
      aria-label={label}
      className={`relative mx-auto w-full max-w-md rounded-3xl border-2 border-ink p-4 shadow-sticker-lg sm:p-5 lg:max-w-lg ${tint} ${className}`}
    >
      {example && (
        <span className="absolute -top-3 right-5 rotate-2 rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-sticker">
          {t.sp.example}
        </span>
      )}
      {children}
    </figure>
  );
}

/** A WhatsApp message as the parent or tutor would see it. */
export function WaBubble({
  children,
  from,
  out = true,
  time,
}: {
  children: ReactNode;
  from?: string;
  out?: boolean;
  time?: string;
}) {
  return (
    <div
      className={`max-w-[92%] rounded-2xl border-2 border-ink px-3.5 py-2.5 text-sm leading-relaxed shadow-sticker ${
        out ? "ml-auto rounded-br-sm bg-success-soft" : "rounded-bl-sm bg-card"
      }`}
    >
      {from && <p className="mb-1 text-xs font-bold text-success">{from}</p>}
      <div className="whitespace-pre-line break-words">{children}</div>
      {time && <p className="mt-1 text-right text-xs text-muted-foreground">{time}</p>}
    </div>
  );
}

/** Small round avatar with initials. */
export function Initials({ name, className = "" }: { name: string; className?: string }) {
  const ini = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-primary-soft font-display text-sm font-black text-primary ${className}`}
      aria-hidden
    >
      {ini}
    </span>
  );
}

/**
 * A part's lighter features. On phones they collapse into one list card (icon, title, one line) so the
 * page stays short; from tablet width up they sit side by side with their scenes.
 */
export function AlsoList({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 font-display text-lg font-black md:hidden">{label}</p>
      <div
        className={`divide-y-2 divide-dashed divide-ink/15 rounded-2xl border-2 border-ink bg-card px-4 shadow-sticker md:grid md:gap-10 md:divide-y-0 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:shadow-none ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
