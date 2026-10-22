import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Heart, Languages, MapPin, School, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { LegalFooter } from "@/components/LegalPage";
import { PlacePicker, type PlaceKind, type PlacePick } from "@/components/PlacePicker";
import { SITE_URL } from "@/lib/config";
import { DICT, useT } from "@/lib/i18n";
import { BUDGETS, LEVELS, MODES, parseMatchQuery, type Budget, type Level, type MatchQuery, type Mode } from "@/lib/match";
import { COMMON_SUBJECTS, normalizeSubject, subjectLabel } from "@/lib/subjects";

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
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold text-primary">
          FeeBook
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16">
        <section className="pb-6 pt-4 text-center sm:pt-10">
          <h1 className="text-balance text-3xl font-extrabold leading-tight sm:text-5xl">{f.heroTitle}</h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty text-lg text-muted-foreground">{f.heroSub}</p>
        </section>

        <MatchFlow />

        <section className="mt-14 space-y-4">
          <h2 className="text-center text-2xl font-bold">{f.howTitle}</h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {f.howSteps.map(([title, desc], i) => (
              <li key={i} className="rounded-2xl border bg-card p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <p className="mt-3 font-bold">{title}</p>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-3">
          {f.trust.map(([title, desc], i) => {
            const Icon = [ShieldCheck, Heart, Languages][i] ?? ShieldCheck;
            return (
              <div key={i} className="flex gap-3 rounded-2xl bg-primary-soft p-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            );
          })}
        </section>

        <div className="mt-10 rounded-2xl border bg-card p-5 text-center">
          <p className="text-muted-foreground">{f.tutorCta}</p>
          <Link to="/for-tutors" className="mt-1 inline-flex items-center gap-1 font-display text-lg font-bold text-primary">
            {f.tutorCtaLink} <ArrowRight className="size-5" />
          </Link>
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
  const [kind, setKind] = useState<PlaceKind>(initial.placeKind ?? (initial.society ? "society" : "school"));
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
    <section aria-label={f.heroTitle} className="rounded-3xl border bg-card p-5 shadow-soft sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        {step > 1 ? (
          <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="size-4" /> {f.back}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2" aria-label={f.step(step, STEPS)}>
          <span className="text-sm text-muted-foreground">{f.step(step, STEPS)}</span>
          <div className="flex gap-1">
            {Array.from({ length: STEPS }, (_, i) => (
              <span key={i} className={`h-1.5 w-5 rounded-full ${i < step ? "bg-primary" : "bg-secondary"}`} />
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
                className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 font-semibold transition ${kind === k ? "border-primary bg-primary-soft text-primary" : "border-border"}`}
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
          <button type="button" onClick={() => go(2)} className="mt-3 min-h-11 text-sm font-semibold text-muted-foreground underline">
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
                {subjectLabel(s, lang)}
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
            <Input value={otherSubject} onChange={(e) => setOtherSubject(e.target.value)} placeholder={f.otherSubject} className="h-12" maxLength={40} aria-label={f.otherSubject} />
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
                <span className="block text-sm font-normal text-muted-foreground">{f.levelSkip[1]}</span>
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
              <Chip key={b} selected={(budget ?? "any") === b} onClick={() => setBudget(b === "any" ? undefined : b)}>
                {f.budgets[b]}
              </Chip>
            ))}
          </div>
          <p className="mb-2 mt-5 font-semibold">{f.mode}</p>
          <div className="flex flex-wrap gap-2">
            {(["any", ...MODES] as const).map((m) => (
              <Chip key={m} selected={(mode ?? "any") === m} onClick={() => setMode(m === "any" ? undefined : m)}>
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
      className={`flex min-h-12 items-center justify-center rounded-xl border-2 px-3 py-2 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        selected ? "border-primary bg-primary-soft text-primary" : "border-border bg-background hover:border-primary/50"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-11 rounded-full border px-4 text-sm font-medium transition ${selected ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
    >
      {children}
    </button>
  );
}
