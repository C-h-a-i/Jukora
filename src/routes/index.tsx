import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/Brand";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Check,
  Columns3,
  Heart,
  Languages,
  ListChecks,
  MapPin,
  Megaphone,
  MessageCircle,
  School,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LegalFooter } from "@/components/LegalPage";
import { PlacePicker, type PlaceKind, type PlacePick } from "@/components/PlacePicker";
import { SITE_URL } from "@/lib/config";
import { DICT, useT } from "@/lib/i18n";
import { AdVideo } from "@/components/AdVideo";
import { Chapter, Contents } from "@/components/Showcase";
import {
  CompareScene,
  FitScene,
  LanguageScene,
  NearScene,
  ProofScene,
  RequestScene,
  WhatsAppScene,
} from "@/components/ParentScenes";
import {
  BUDGETS,
  LEVELS,
  MODES,
  parseMatchQuery,
  type Budget,
  type Level,
  type MatchQuery,
  type Mode,
} from "@/lib/match";
import { COMMON_SUBJECTS, normalizeSubject, subjectLabel } from "@/lib/subjects";
import { LINE_BLOCK, subjectColor } from "@/lib/subject-colors";

// Parent-first homepage: "Find the perfect tutor for your child" in a few taps, no account.
export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): MatchQuery & { step?: number } => {
    const q = parseMatchQuery(s);
    const step = Number(s["step"]);
    return { ...q, ...(step >= 1 && step <= 5 ? { step } : {}) };
  },
  head: () => ({
    meta: [
      { title: DICT.en.find.metaTitle },
      { name: "description", content: DICT.en.find.metaDesc },
      { property: "og:title", content: DICT.en.find.metaTitle },
      { property: "og:description", content: DICT.en.find.metaDesc },
      { property: "og:url", content: `${SITE_URL}/` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
  component: Home,
});

const STEPS = 5;

function Home() {
  const { t } = useT();
  const f = t.find;
  const s = t.sp;
  return (
    <div className="relative min-h-screen bg-washi">
      <header className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="relative pb-16">
        {/* Notebook cover: a bold indigo block with a label sticker, the teacher's seal and the finder. */}
        <div className="mx-auto max-w-6xl px-3 sm:px-6">
          <section className="relative flex flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink bg-primary px-4 pb-8 pt-6 text-primary-foreground shadow-sticker-lg sm:px-8 sm:pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:px-12 lg:py-12">
            {/* Cover binding stripes. */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-accent"
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-y-0 left-3 w-1 bg-ink" aria-hidden />
            <div className="relative ml-3 lg:col-start-1 lg:row-start-1">
              <div className="relative rounded-2xl border-2 border-ink bg-card p-4 pb-10 text-center text-foreground shadow-sticker sm:p-6 sm:pb-10 lg:p-8 lg:pb-10 lg:text-left">
                <div
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-ruled opacity-60"
                  aria-hidden
                />
                <h1 className="relative text-balance text-[2.1rem] font-black leading-[1.08] sm:text-5xl [&:lang(hi)]:leading-[1.3] [&:lang(kn)]:leading-[1.4]">
                  {f.heroTitle}
                </h1>
                <p className="relative mx-auto mt-3 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg lg:mx-0">
                  {f.heroSub}
                </p>
                <span
                  className="absolute -bottom-5 -right-3 grid size-14 place-items-center rounded-[0.7rem] border-2 border-ink bg-seal text-seal-foreground animate-stamp"
                  aria-hidden
                >
                  <Check className="size-8" strokeWidth={3.5} />
                </span>
              </div>
            </div>
            {/* What parents get: under the finder on phones, under the title on wide screens. */}
            <ul className="relative order-last ml-3 mt-8 space-y-4 lg:order-none lg:col-start-1 lg:row-start-2 lg:mt-10">
              {f.trust.map(([title, desc], i) => {
                const Icon = [ShieldCheck, Heart, Languages][i] ?? ShieldCheck;
                return (
                  <li key={title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-accent text-accent-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-bold">{title}</span>
                      <span className="block text-sm text-primary-foreground/80">{desc}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="relative ml-3 mt-8 text-foreground lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
              <MatchFlow />
            </div>
          </section>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mt-16 md:mt-24">
            <Contents
              title={s.contentsTitle}
              sub={s.contentsSub}
              groups={[
                {
                  items: [
                    { id: "fit", dye: "bg-yuzu-block", label: s.fit.nav, icon: ListChecks },
                    { id: "proof", dye: "bg-matcha-block", label: s.proof.nav, icon: BadgeCheck },
                    { id: "compare", dye: "bg-sakura-block", label: s.compare.nav, icon: Columns3 },
                    {
                      id: "whatsapp",
                      dye: "bg-asagi-block",
                      label: s.whatsapp.nav,
                      icon: MessageCircle,
                    },
                    { id: "request", dye: "bg-kuri-block", label: s.request.nav, icon: Megaphone },
                    { id: "near", dye: "bg-ai-block", label: s.near.nav, icon: MapPin },
                    { id: "language", dye: "bg-fuji-block", label: s.lang.nav, icon: Languages },
                  ],
                },
              ]}
            />
          </div>

          <section className="mt-16 md:mt-24" aria-labelledby="ad-video-title">
            <h2 id="ad-video-title" className="mb-5 text-3xl font-black sm:text-4xl">
              {t.videoParentsTitle}
            </h2>
            <div className="mx-auto max-w-4xl">
              <AdVideo name="parents" />
            </div>
          </section>

          <div className="mt-20 space-y-20 md:mt-28 md:space-y-32">
            <Chapter id="fit" {...s.fit} scene={<FitScene />} />
            <Chapter id="proof" {...s.proof} scene={<ProofScene />} flip spread />
            <Chapter id="compare" {...s.compare} scene={<CompareScene />} />
            <Chapter id="whatsapp" {...s.whatsapp} scene={<WhatsAppScene />} flip />
            <Chapter id="request" {...s.request} scene={<RequestScene />} />
            <Chapter id="near" {...s.near} scene={<NearScene />} flip />
            <Chapter id="language" {...s.lang} scene={<LanguageScene />} />
          </div>

          <section className="mt-20 md:mt-32">
            <h2 className="text-3xl font-black sm:text-4xl">{f.howTitle}</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-3">
              {f.howSteps.map(([title, desc], i) => (
                <li
                  key={i}
                  className={`flex gap-4 rounded-2xl border-2 border-ink p-4 shadow-sticker sm:block sm:p-6 ${["bg-yuzu-soft", "bg-matcha-soft", "bg-sakura-soft"][i] ?? "bg-card"}`}
                >
                  <span className="numeral-outline text-6xl" aria-hidden>
                    {["１", "２", "３"][i] ?? i + 1}
                  </span>
                  <div className="sm:mt-3">
                    <h3 className="font-bold">{title}</h3>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* The close: back to the finder. */}
          <section className="relative mt-16 overflow-hidden rounded-3xl border-2 border-ink bg-card px-6 py-10 shadow-sticker-lg sm:px-12 sm:py-14 md:flex md:items-center md:justify-between md:gap-10">
            <div className="pointer-events-none absolute inset-0 bg-ruled opacity-70" aria-hidden />
            <div className="relative">
              <h2 className="text-balance text-3xl font-black sm:text-5xl">{s.finalTitle}</h2>
              <p className="mt-2 text-lg text-muted-foreground">{s.finalSub}</p>
            </div>
            <Button
              asChild
              size="lg"
              className="relative mt-6 h-14 w-full shrink-0 px-8 text-base sm:w-auto md:mt-0"
            >
              <a href="#finder">
                {s.finalCta} <ArrowUp className="size-5" />
              </a>
            </Button>
          </section>

          <div className="mt-8 flex flex-col items-start gap-4 rounded-3xl border-2 border-ink shadow-sticker-lg bg-primary bg-seigaiha px-6 py-7 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg">{f.tutorCta}</p>
            <Button asChild variant="accent" className="h-11 px-5 font-bold">
              <Link to="/for-tutors">
                {f.tutorCtaLink} <ArrowRight className="size-5" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}

function MatchFlow() {
  const { t, lang } = useT();
  const f = t.find;
  const navigate = useNavigate();
  const initial = Route.useSearch();
  const [step, setStep] = useState(initial.step ?? 1);
  const [kind, setKind] = useState<PlaceKind>(
    initial.placeKind ?? (initial.society ? "society" : "school"),
  );
  const [place, setPlace] = useState<PlacePick | null>(
    initial.school
      ? { kind: "school", id: "url", name: initial.school, slug: initial.school }
      : initial.society
        ? { kind: "society", id: "url", name: initial.society, slug: initial.society }
        : initial.place
          ? { kind: initial.placeKind ?? "school", id: null, name: initial.place }
          : null,
  );
  const [grade, setGrade] = useState<number | undefined>(initial.grade);
  const [subject, setSubject] = useState<string | undefined>(initial.subject);
  const [otherSubject, setOtherSubject] = useState("");
  const [level, setLevel] = useState<Level | undefined>(initial.level);
  const [budget, setBudget] = useState<Budget | undefined>(initial.budget);
  const [mode, setMode] = useState<Mode | undefined>(initial.mode);

  const go = (n: number) => setStep(Math.min(Math.max(n, 1), STEPS));
  const finish = () => {
    const q: MatchQuery = {
      ...(place?.slug && place.kind === "school" ? { school: place.slug } : {}),
      ...(place?.slug && place.kind === "society" ? { society: place.slug } : {}),
      ...(place && !place.slug ? { place: place.name, placeKind: place.kind } : {}),
      ...(grade !== undefined ? { grade } : {}),
      ...(subject ? { subject } : {}),
      ...(level ? { level } : {}),
      ...(budget ? { budget } : {}),
      ...(mode ? { mode } : {}),
    };
    navigate({ to: "/find", search: q });
  };

  const grades = [0, ...Array.from({ length: 12 }, (_, i) => i + 1), 13];

  return (
    <section
      id="finder"
      aria-label={f.heroTitle}
      className="relative washi-tape scroll-mt-6 rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker-lg sm:p-7"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"
          >
            <ArrowLeft className="size-4" /> {f.back}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2" aria-label={f.step(step, STEPS)}>
          <span className="text-sm text-muted-foreground">{f.step(step, STEPS)}</span>
          <div className="flex gap-1">
            {Array.from({ length: STEPS }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 w-5 rounded-full ${i < step ? "bg-primary" : "bg-secondary"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {step === 1 && (
        <Step title={f.q1} help={f.q1Help}>
          <div role="tablist" className="mb-3 grid grid-cols-2 gap-2">
            {(["school", "society"] as const).map((k) => (
              <button
                key={k}
                role="tab"
                type="button"
                aria-selected={kind === k}
                onClick={() => {
                  setKind(k);
                  if (place?.kind !== k) setPlace(null);
                }}
                className={`flex min-h-11 items-center justify-center gap-2 press rounded-xl border-2 border-ink font-bold shadow-sticker ${kind === k ? "bg-accent text-accent-foreground" : "bg-card"}`}
              >
                {k === "school" ? <School className="size-4" /> : <MapPin className="size-4" />}
                {k === "school" ? f.tabSchool : f.tabSociety}
              </button>
            ))}
          </div>
          <PlacePicker
            key={kind}
            kind={kind}
            value={place?.kind === kind ? place : null}
            onChange={(p) => {
              setPlace(p);
              if (p) go(2);
            }}
            placeholder={kind === "school" ? f.searchSchool : f.searchSociety}
          />
          <button
            type="button"
            onClick={() => go(2)}
            className="mt-3 min-h-11 text-sm font-semibold text-muted-foreground underline"
          >
            {f.skipPlace}
          </button>
        </Step>
      )}

      {step === 2 && (
        <Step title={f.q2}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {grades.map((g) => (
              <Choice
                key={g}
                selected={grade === g}
                onClick={() => {
                  setGrade(g);
                  go(3);
                }}
              >
                {g === 0 ? f.kg : g === 13 ? f.college : f.classN(g)}
              </Choice>
            ))}
          </div>
        </Step>
      )}

      {step === 3 && (
        <Step title={f.q3}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {COMMON_SUBJECTS.map((s) => (
              <Choice
                key={s}
                selected={subject === s}
                onClick={() => {
                  setSubject(s);
                  go(4);
                }}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`size-3 shrink-0 rounded-full border-2 border-ink ${LINE_BLOCK[subjectColor(s)]}`}
                    aria-hidden
                  />
                  {subjectLabel(s, lang)}
                </span>
              </Choice>
            ))}
          </div>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const k = normalizeSubject(otherSubject);
              if (k) {
                setSubject(k);
                go(4);
              }
            }}
          >
            <Input
              value={otherSubject}
              onChange={(e) => setOtherSubject(e.target.value)}
              placeholder={f.otherSubject}
              className="h-12"
              maxLength={40}
              aria-label={f.otherSubject}
            />
            <Button type="submit" variant="outline" className="h-12" aria-label={f.next}>
              <ArrowRight />
            </Button>
          </form>
        </Step>
      )}

      {step === 4 && (
        <Step title={f.q4}>
          <div className="grid gap-2">
            {LEVELS.map((l) => {
              const [title, desc] = f.levels[l] ?? [l, ""];
              return (
                <Choice
                  key={l}
                  selected={level === l}
                  onClick={() => {
                    setLevel(l);
                    go(5);
                  }}
                  className="items-start justify-start p-4 text-left"
                >
                  <span>
                    <span className="block text-base font-bold">{title}</span>
                    <span className="block text-sm font-normal text-muted-foreground">{desc}</span>
                  </span>
                </Choice>
              );
            })}
            {/* Parents who'd rather not label their child: no level, so tutors of every level are shown. */}
            <Choice
              selected={false}
              onClick={() => {
                setLevel(undefined);
                go(5);
              }}
              className="items-start justify-start border-dashed p-4 text-left"
            >
              <span>
                <span className="block text-base font-bold">{f.levelSkip[0]}</span>
                <span className="block text-sm font-normal text-muted-foreground">
                  {f.levelSkip[1]}
                </span>
              </span>
            </Choice>
          </div>
        </Step>
      )}

      {step === 5 && (
        <Step title={f.q5}>
          <p className="mb-2 font-semibold">{f.budget}</p>
          <div className="flex flex-wrap gap-2">
            {(["any", ...BUDGETS] as const).map((b) => (
              <Chip
                key={b}
                selected={(budget ?? "any") === b}
                onClick={() => setBudget(b === "any" ? undefined : b)}
              >
                {f.budgets[b]}
              </Chip>
            ))}
          </div>
          <p className="mb-2 mt-5 font-semibold">{f.mode}</p>
          <div className="flex flex-wrap gap-2">
            {(["any", ...MODES] as const).map((m) => (
              <Chip
                key={m}
                selected={(mode ?? "any") === m}
                onClick={() => setMode(m === "any" ? undefined : m)}
              >
                {f.modes[m]}
              </Chip>
            ))}
          </div>
          <Button size="lg" className="mt-6 h-14 w-full text-base" onClick={finish}>
            {f.showTutors} <ArrowRight />
          </Button>
        </Step>
      )}
    </section>
  );
}

function Step({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <div className="animate-in fade-in slide-in-from-right-2 duration-200 motion-reduce:animate-none">
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
      {help && <p className="mt-1 text-sm text-muted-foreground">{help}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Choice({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`sticker press flex min-h-12 items-center justify-center rounded-xl px-3 py-2 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
        selected ? "bg-primary text-primary-foreground" : "bg-card"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`press min-h-11 rounded-full border-2 border-ink px-4 text-sm font-bold shadow-sticker ${selected ? "bg-primary text-primary-foreground" : "bg-card"}`}
    >
      {children}
    </button>
  );
}
