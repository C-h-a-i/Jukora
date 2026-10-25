import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Seal } from "@/components/Brand";
import { LINE_BLOCK, subjectColor } from "@/lib/subject-colors";
import { Logo } from "@/components/Brand";
import {
  BookOpen,
  CalendarClock,
  Copy,
  GraduationCap,
  IndianRupee,
  Languages,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EnquiryForm } from "@/components/EnquiryForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SITE_URL } from "@/lib/config";
import { rupees, waLink } from "@/lib/format";
import { DICT, useT, type Dict } from "@/lib/i18n";
import { academicYear, bestForLevels, feeRange, type PublicProfile } from "@/lib/profile";
import { visitorId } from "@/lib/visitor";
import type { PublicReviews } from "@/lib/reviews";
import { ReviewsSection } from "@/components/ReviewsSection";

// Public tutor page: jukora.in/t/<slug>. Loaded on the server so link previews in WhatsApp show the tutor.
export const Route = createFileRoute("/t/$slug")({
  loader: async ({ params }) => {
    const slug = params.slug.toLowerCase();
    // Unknown, unpublished or expired pages are a real 404 (not a 200 "not found" page) so Google drops them.
    if (!/^[a-z0-9-]{3,40}$/.test(slug)) throw notFound();
    // Loaders ship in the first-load bundle, so the database client is fetched here, when needed.
    const { supabase } = await import("@/lib/pending-database");
    const [{ data, error }, rv] = await Promise.all([
      supabase.rpc("get_public_profile", { _slug: slug }),
      supabase.rpc("get_public_reviews", { _slug: slug }).then(
        (r) => r,
        () => ({ data: null }),
      ),
    ]);
    if (error) throw error;
    const profile = (data as unknown as (PublicProfile & { og_image_url?: string | null }) | null) ?? null;
    if (!profile) throw notFound();
    // Reviews are optional: if they can't load, the page still shows.
    const reviews = ((rv as { data: unknown }).data as PublicReviews | null) ?? null;
    return { profile, reviews };
  },
  notFoundComponent: NotFoundPage,
  head: ({ loaderData }) => {
    const p = loaderData?.profile;
    const en = DICT.en.pf;
    if (!p) return { meta: [{ title: "Page not found — Jukora" }, { name: "robots", content: "noindex" }] };
    const canonical = `${SITE_URL}/t/${p.slug}`;
    const title = en.metaTitle(p.name, p.subjects.slice(0, 3).join(", "));
    const desc = p.headline || en.metaDesc(p.area, p.classes.map((c) => en.classLabels[c] ?? c).join(", "));
    // Link preview: the tutor's generated card, else their photo, else the Jukora default.
    const image = p.og_image_url
      ? [
          { property: "og:image", content: `${canonical}/og.png` },
          { property: "og:image:width", content: "1200" },
          { property: "og:image:height", content: "630" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : p.photo_url
        ? [{ property: "og:image", content: p.photo_url }, { name: "twitter:card", content: "summary" }]
        : [{ property: "og:image", content: `${SITE_URL}/og-default.png` }, { name: "twitter:card", content: "summary_large_image" }];
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:type", content: "profile" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: canonical },
        ...image,
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: TutorPage,
});

type Src = "self" | "records" | "parents";

/** Where a piece of information comes from. Shown on every section so parents know what to trust. */
function Source({ kind, t }: { kind: Src; t: Dict }) {
  const label = kind === "self" ? t.pf.srcSelf : kind === "records" ? t.pf.srcRecords : t.pf.srcParents;
  return kind === "self" ? (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
      <UserRound className="size-3.5" aria-hidden /> {label}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-seal/25 bg-seal/[0.06] px-2 py-0.5 text-xs font-semibold">
      <Seal size="sm" /> {label}
    </span>
  );
}

function TutorPage() {
  const { profile: p, reviews } = Route.useLoaderData();
  const { t, locale } = useT();
  const pf = t.pf;

  const fee = feeRange(p.fee_from, p.fee_to, rupees, pf.from);
  const classes = p.classes.map((c) => pf.classLabels[c] ?? c);
  const waHref = p.enquiry_phone ? waLink(p.enquiry_phone, pf.enquiryMsg(p.name, p.subjects[0] ?? "")) : null;
  const [enquiring, setEnquiring] = useState(false);

  // Count one view per visitor per day (only a hash of a random browser ID is stored; no IP addresses).
  useEffect(() => {
    const id = visitorId();
    if (id) void import("@/lib/pending-database").then(({ supabase }) => supabase.rpc("record_profile_view", { _slug: p.slug, _visitor: id }));
  }, [p.slug]);
  const url = `${SITE_URL}/t/${p.slug}`;
  const since = new Date(p.member_since).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const bestFor = bestForLevels(p.strengths);
  const localFamilies = p.schools.length + p.societies.length;

  // Verified stats strip: only numbers Jukora computes from fee records.
  const stats: { value: string; label: string }[] = [];
  if (p.retention?.avg_stay_months != null) stats.push({ value: String(p.retention.avg_stay_months), label: pf.statsStay });
  if (p.retention?.reenrol_pct != null) stats.push({ value: `${p.retention.reenrol_pct}%`, label: pf.statsBack });
  if (p.active_students >= 3) stats.push({ value: String(p.active_students), label: pf.statsStudents });

  return (
    <Shell>
      {/* Hero */}
      <section className="overflow-hidden rounded-3xl border-2 border-ink bg-card shadow-sticker-lg" aria-labelledby="tutor-name">
        <div className={`relative h-24 overflow-hidden border-b-2 border-ink ${LINE_BLOCK[subjectColor(p.subjects[0])]}`}>
          <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
          <span className="absolute -top-4 right-3 font-display text-8xl font-black leading-none opacity-20" aria-hidden>塾</span>
        </div>
        <div className="-mt-12 space-y-3 px-5 pb-5">
          <div className="relative size-24 overflow-hidden rounded-full border-[3px] border-ink bg-secondary shadow-sticker">
            {p.photo_url ? (
              <img src={p.photo_url} alt={p.name} width={96} height={96} decoding="async" fetchPriority="high" className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center font-display text-3xl font-bold text-primary" aria-hidden>
                {p.name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 id="tutor-name" className="text-3xl font-black leading-tight">
              {p.name}
            </h1>
            {p.headline && <p className="mt-1 text-muted-foreground">{p.headline}</p>}
          </div>
          <ul className="flex flex-wrap gap-2 text-sm">
            {p.subjects.slice(0, 6).map((s) => (
              <li key={s} className={`rounded-full border-2 border-ink px-3 py-1 font-bold ${LINE_BLOCK[subjectColor(s)]}`}>
                {s}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {p.area && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden /> {[p.area, p.city].filter(Boolean).join(", ")}
              </span>
            )}
            {p.experience_years !== null && (
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="size-4" aria-hidden /> {pf.yearsTeaching(p.experience_years)}
              </span>
            )}
          </div>
          {fee && (
            <p className="font-display text-2xl font-bold text-primary">
              {fee} <span className="text-base font-medium text-muted-foreground">{pf.perMonth}</span>
            </p>
          )}
          <Source kind="self" t={t} />
          {waHref && (
            <Button variant="whatsapp" size="lg" className="hidden w-full sm:flex" onClick={() => setEnquiring(true)}>
              <MessageCircle aria-hidden /> {pf.enquire}
            </Button>
          )}
        </div>
      </section>

      {/* Verified stats strip */}
      {stats.length > 0 && (
        <section className="relative space-y-3 rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker" aria-label={pf.srcRecords}>
          <dl className={`grid gap-3 ${stats.length === 1 ? "" : stats.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-3xl font-black text-primary">{s.value}</span>
                  <span className="block text-sm font-semibold leading-tight">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            <Source kind="records" t={t} />
            {p.retention?.reenrol_pct != null && <span>· {pf.retention.reenrolLabel(academicYear(p.retention.reenrol_year))}</span>}
            {p.retention?.tracked_since && (
              <span>
                · {pf.retention.trackedSince(new Date(p.retention.tracked_since).toLocaleDateString(locale, { month: "long", year: "numeric" }))}
              </span>
            )}
          </p>
        </section>
      )}

      {/* Best for */}
      {(bestFor.length > 0 || p.strengths.length > 0) && (
        <Block icon={<Target className="size-5 text-primary" />} title={pf.bestFor} source={<Source kind="self" t={t} />}>
          {bestFor.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {bestFor.map((b) => (
                <li key={b} className="rounded-full border-2 border-primary/30 bg-primary-soft px-3 py-1 text-sm font-semibold">
                  {pf.bestForLabels[b]}
                </li>
              ))}
            </ul>
          )}
          {p.strengths.length > 0 && (
            <div className="grid gap-2">
              {p.strengths.map((k) => {
                const [title, desc] = pf.strengthLabels[k] ?? [k, ""];
                return (
                  <div key={k} className="flex gap-3 rounded-xl border p-3">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {p.strengths_note && <p className="whitespace-pre-line">{p.strengths_note}</p>}
        </Block>
      )}

      {/* Fees */}
      {(fee || p.fee_note) && (
        <Block icon={<IndianRupee className="size-5 text-primary" />} title={pf.fees} source={<Source kind="self" t={t} />}>
          {fee && (
            <p className="font-semibold">
              {fee} {pf.perMonth}
            </p>
          )}
          {p.fee_note && <p className="text-muted-foreground">{p.fee_note}</p>}
        </Block>
      )}

      {/* Schedule */}
      <Block icon={<CalendarClock className="size-5 text-primary" />} title={pf.schedule} source={<Source kind="self" t={t} />}>
        <Facts
          rows={[
            [pf.subjects, p.subjects.join(", ")],
            [pf.classes, classes.join(", ")],
            [pf.boards, p.boards.map((b) => pf.boardLabels[b] ?? b).join(", ")],
            [pf.modes, p.modes.map((m) => pf.modeLabels[m] ?? m).join(", ")],
            [pf.batch, p.batch_size ? (pf.batchLabels[p.batch_size] ?? "") : ""],
            [pf.timings, p.timings],
            [pf.area, [...new Set([p.area, p.society].filter(Boolean))].join(" · ")],
          ]}
        />
        {p.languages.length > 0 && (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Languages className="size-4" aria-hidden /> {p.languages.map((l) => pf.langLabels[l] ?? l).join(", ")}
          </p>
        )}
      </Block>

      {/* Schools and societies: counted from Jukora student records (2+ consenting students each) */}
      {localFamilies > 0 && (
        <Block icon={<MapPin className="size-5 text-primary" />} title={pf.trustedLocally} source={<Source kind="records" t={t} />}>
          {p.schools.length > 0 && <TagList label={pf.fromSchools} items={p.schools} />}
          {p.societies.length > 0 && <TagList label={pf.fromSocieties} items={p.societies} />}
        </Block>
      )}

      {/* Results */}
      {p.achievements && (
        <Block icon={<Trophy className="size-5 text-primary" />} title={pf.secResults} source={<Source kind="self" t={t} />}>
          <p className="whitespace-pre-line">{p.achievements}</p>
        </Block>
      )}

      {p.bio && (
        <Block icon={<BookOpen className="size-5 text-primary" />} title={pf.about} source={<Source kind="self" t={t} />}>
          <p className="whitespace-pre-line">{p.bio}</p>
          {p.qualifications && <p className="text-sm text-muted-foreground">{p.qualifications}</p>}
        </Block>
      )}

      {/* Reviews (verified by parents; filled in by invited parents of paying students) */}
      <Block icon={<MessageSquareQuote className="size-5 text-primary" />} title={pf.reviewsTitle} source={<Source kind="parents" t={t} />}>
        <ReviewsSection data={reviews} />
      </Block>

      <div className="space-y-3 rounded-3xl border border-asagi/20 bg-asagi-soft p-5">
        <p className="font-semibold">{pf.sharePage}</p>
        <div className="grid gap-2 min-[400px]:grid-cols-2">
          <Button
            variant="outline"
            className="h-11"
            onClick={() => {
              navigator.clipboard?.writeText(url);
              toast.success(pf.linkCopied);
            }}
          >
            <Copy aria-hidden /> {pf.copyLink}
          </Button>
          <Button asChild variant="whatsapp" className="h-11">
            <a href={`https://wa.me/?text=${encodeURIComponent(`${p.name}: ${url}`)}`} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden /> {pf.shareWa}
            </a>
          </Button>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {pf.tutorProvided} · Jukora · {since}
      </p>

      {/* Sticky enquire (mobile) */}
      {waHref && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
          <Button variant="whatsapp" size="lg" className="w-full" onClick={() => setEnquiring(true)}>
            <MessageCircle aria-hidden /> {pf.enquire}
          </Button>
        </div>
      )}
      {p.enquiry_phone && (
        <EnquiryForm open={enquiring} onOpenChange={setEnquiring} slug={p.slug} tutor={p.name} phone={p.enquiry_phone} subjects={p.subjects} />
      )}
    </Shell>
  );
}

function NotFoundPage() {
  const { t } = useT();
  return (
    <Shell>
      <div className="rounded-3xl border-2 border-ink bg-card shadow-sticker p-8 text-center">
        <h1 className="font-display text-xl font-bold">{t.pf.notFoundTitle}</h1>
        <p className="mt-2 text-muted-foreground">{t.pf.notFoundBody}</p>
        <Link to="/" className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary underline">
          {t.find.heroTitle}
        </Link>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useT();
  return (
    <div className="min-h-screen bg-washi">
      <header className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto max-w-xl space-y-4 px-4 pb-28">
        {children}
        <Link to="/for-tutors" className="block min-h-11 text-center text-sm font-semibold text-primary underline">
          {t.pf.tutorCta}
        </Link>
      </main>
    </div>
  );
}

function Block({ icon, title, source, children }: { icon: ReactNode; title: string; source?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          {icon}
          {title}
        </h2>
        {source}
      </div>
      {children}
    </section>
  );
}

function Facts({ rows }: { rows: [string, string][] }) {
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return (
    <dl className="divide-y">
      {shown.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2 text-sm">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function TagList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{label}</p>
      <ul className="flex flex-wrap gap-2">
        {items.map((s) => (
          <li key={s} className="rounded-full border bg-background px-3 py-1 text-sm font-medium">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
