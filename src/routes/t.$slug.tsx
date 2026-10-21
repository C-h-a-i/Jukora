import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/config";
import {
  BookOpen,
  Clock,
  Copy,
  GraduationCap,
  IndianRupee,
  Languages,
  MapPin,
  MessageCircle,
  School,
  Sparkles,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { rupees } from "@/lib/format";
import { DICT, useT } from "@/lib/i18n";
import { academicYear, feeRange, type PublicProfile } from "@/lib/profile";

// Public tutor page: getfeebook.in/t/<slug>. Loaded on the server so link previews in WhatsApp show the tutor.
export const Route = createFileRoute("/t/$slug")({
  loader: async ({ params }) => {
    const slug = params.slug.toLowerCase();
    // Unknown, unpublished or expired pages are a real 404 (not a 200 "not found" page) so Google drops them.
    if (!/^[a-z0-9-]{3,40}$/.test(slug)) throw notFound();
    const { data, error } = await supabase.rpc("get_public_profile", { _slug: slug });
    if (error) throw error;
    const profile = (data as unknown as PublicProfile | null) ?? null;
    if (!profile) throw notFound();
    return { profile };
  },
  notFoundComponent: NotFoundPage,
  head: ({ loaderData }) => {
    const p = loaderData?.profile;
    const en = DICT.en.pf;
    if (!p) return { meta: [{ title: "Page not found — FeeBook" }, { name: "robots", content: "noindex" }] };
    const canonical = `${SITE_URL}/t/${p.slug}`;
    const title = en.metaTitle(p.name, p.subjects.slice(0, 3).join(", "));
    const desc = p.headline || en.metaDesc(p.area, p.classes.map((c) => en.classLabels[c] ?? c).join(", "));
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:type", content: "profile" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(p.photo_url ? [{ property: "og:image", content: p.photo_url }] : []),
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: TutorPage,
});

function TutorPage() {
  const { profile: p } = Route.useLoaderData();
  const { t, locale } = useT();
  const pf = t.pf;

  const fee = feeRange(p.fee_from, p.fee_to, rupees, pf.from);
  const classes = p.classes.map((c) => pf.classLabels[c] ?? c);
  const waText = pf.enquiryMsg(p.name, p.subjects[0] ?? "");
  const waHref = p.enquiry_phone ? `https://wa.me/91${p.enquiry_phone}?text=${encodeURIComponent(waText)}` : null;
  const url = `${SITE_URL}/t/${p.slug}`;
  const since = new Date(p.member_since).toLocaleDateString(locale, { month: "long", year: "numeric" });

  return (
    <Shell>
      {/* Header card */}
      <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="h-20 bg-hero" />
        <div className="-mt-12 space-y-3 px-5 pb-5">
          <div className="size-24 overflow-hidden rounded-full border-4 border-card bg-secondary">
            {p.photo_url ? (
              <img src={p.photo_url} alt={p.name} className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center font-display text-3xl font-bold text-primary">
                {p.name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold leading-tight">{p.name}</h1>
            {p.headline && <p className="mt-1 text-muted-foreground">{p.headline}</p>}
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {p.subjects.slice(0, 6).map((s) => (
              <span key={s} className="rounded-full bg-primary-soft px-3 py-1 font-semibold text-primary">
                {s}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {p.area && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" /> {[p.area, p.city].filter(Boolean).join(", ")}
              </span>
            )}
            {p.experience_years !== null && (
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="size-4" /> {pf.yearsTeaching(p.experience_years)}
              </span>
            )}
            {p.active_students >= 3 && (
              <span className="inline-flex items-center gap-1">
                <Users className="size-4" /> {pf.studentsCount(p.active_students)}
              </span>
            )}
          </div>
          {fee && (
            <p className="font-display text-2xl font-bold text-primary">
              {fee} <span className="text-base font-medium text-muted-foreground">{pf.perMonth}</span>
            </p>
          )}
          {waHref && (
            <Button asChild variant="whatsapp" size="lg" className="w-full">
              <a href={waHref} target="_blank" rel="noreferrer">
                <MessageCircle /> {pf.enquire}
              </a>
            </Button>
          )}
        </div>
      </div>

      {/* Retention: from FeeBook fee records, can't be typed in */}
      {(p.retention?.avg_stay_months != null || p.retention?.reenrol_pct != null) && (
        <section className="space-y-3 rounded-3xl border-2 border-success/40 bg-success-soft p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {p.retention?.avg_stay_months != null && (
              <div>
                <p className="font-display text-3xl font-extrabold text-success">
                  {p.retention.avg_stay_months}{" "}
                  <span className="text-lg font-bold">{pf.retention.months(p.retention.avg_stay_months)}</span>
                </p>
                <p className="font-semibold">{pf.retention.avgStayLabel}</p>
              </div>
            )}
            {p.retention?.reenrol_pct != null && (
              <div>
                <p className="font-display text-3xl font-extrabold text-success">{p.retention.reenrol_pct}%</p>
                <p className="font-semibold">{pf.retention.reenrolLabel(academicYear(p.retention.reenrol_year))}</p>
              </div>
            )}
          </div>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> {pf.retention.verified}
            {p.retention?.tracked_since &&
              ` · ${pf.retention.trackedSince(new Date(p.retention.tracked_since).toLocaleDateString(locale, { month: "long", year: "numeric" }))}`}
          </p>
        </section>
      )}

      {/* What they're best at: the differentiator */}
      {p.strengths.length > 0 && (
        <Block icon={<Sparkles className="size-5 text-primary" />} title={pf.bestAt}>
          <div className="grid gap-2">
            {p.strengths.map((k) => {
              const [title, desc] = pf.strengthLabels[k] ?? [k, ""];
              return (
                <div key={k} className="rounded-xl border-2 border-primary/30 bg-primary-soft p-3">
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              );
            })}
          </div>
          {p.strengths_note && <p className="whitespace-pre-line">{p.strengths_note}</p>}
        </Block>
      )}

      {p.bio && (
        <Block icon={<BookOpen className="size-5 text-primary" />} title={pf.about}>
          <p className="whitespace-pre-line">{p.bio}</p>
          {p.qualifications && <p className="text-sm text-muted-foreground">{p.qualifications}</p>}
        </Block>
      )}

      <Block icon={<School className="size-5 text-primary" />} title={pf.teaches}>
        <Facts
          rows={[
            [pf.subjects, p.subjects.join(", ")],
            [pf.classes, classes.join(", ")],
            [pf.boards, p.boards.map((b) => pf.boardLabels[b] ?? b).join(", ")],
          ]}
        />
      </Block>

      <Block icon={<Clock className="size-5 text-primary" />} title={pf.howWhere}>
        <Facts
          rows={[
            [pf.modes, p.modes.map((m) => pf.modeLabels[m] ?? m).join(", ")],
            [pf.batch, p.batch_size ? (pf.batchLabels[p.batch_size] ?? "") : ""],
            [pf.timings, p.timings],
            [pf.area, [p.area, p.society].filter(Boolean).join(" · ")],
          ]}
        />
        {p.languages.length > 0 && (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Languages className="size-4" /> {p.languages.map((l) => pf.langLabels[l] ?? l).join(", ")}
          </p>
        )}
      </Block>

      {(fee || p.fee_note) && (
        <Block icon={<IndianRupee className="size-5 text-primary" />} title={pf.fees}>
          {fee && (
            <p className="font-semibold">
              {fee} {pf.perMonth}
            </p>
          )}
          {p.fee_note && <p className="text-muted-foreground">{p.fee_note}</p>}
        </Block>
      )}

      {p.achievements && (
        <Block icon={<Trophy className="size-5 text-primary" />} title={pf.secResults}>
          <p className="whitespace-pre-line">{p.achievements}</p>
        </Block>
      )}

      {(p.schools.length > 0 || p.societies.length > 0) && (
        <Block icon={<MapPin className="size-5 text-primary" />} title={pf.trustedLocally}>
          {p.schools.length > 0 && <TagList label={pf.fromSchools} items={p.schools} />}
          {p.societies.length > 0 && <TagList label={pf.fromSocieties} items={p.societies} />}
        </Block>
      )}

      <div className="space-y-3 rounded-3xl border bg-card p-5">
        <p className="font-semibold">{pf.sharePage}</p>
        <div className="grid gap-2 min-[400px]:grid-cols-2">
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard?.writeText(url);
              toast.success(pf.linkCopied);
            }}
          >
            <Copy /> {pf.copyLink}
          </Button>
          <Button asChild variant="whatsapp">
            <a href={`https://wa.me/?text=${encodeURIComponent(`${p.name}: ${url}`)}`} target="_blank" rel="noreferrer">
              <MessageCircle /> {pf.shareWa}
            </a>
          </Button>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        {pf.tutorProvided} · FeeBook · {since}
      </p>

      {waHref && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur sm:hidden">
          <Button asChild variant="whatsapp" size="lg" className="w-full">
            <a href={waHref} target="_blank" rel="noreferrer">
              <MessageCircle /> {pf.enquire}
            </a>
          </Button>
        </div>
      )}
    </Shell>
  );
}

function NotFoundPage() {
  const { t } = useT();
  return (
    <Shell>
      <div className="rounded-3xl border bg-card p-8 text-center">
        <p className="font-display text-xl font-bold">{t.pf.notFoundTitle}</p>
        <p className="mt-2 text-muted-foreground">{t.pf.notFoundBody}</p>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useT();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="font-display text-xl font-bold text-primary">
          FeeBook
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto max-w-xl space-y-4 px-4 pb-28">
        {children}
        <Link to="/for-tutors" className="block text-center text-sm font-semibold text-primary underline">
          {t.pf.tutorCta}
        </Link>
      </main>
    </div>
  );
}

function Block({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-3xl border bg-card p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        {icon}
        {title}
      </h2>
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
      <div className="flex flex-wrap gap-2">
        {items.map((s) => (
          <span key={s} className="rounded-full border bg-background px-3 py-1 text-sm font-medium">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
