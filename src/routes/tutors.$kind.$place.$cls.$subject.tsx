import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Logo } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RequestTutor } from "@/components/RequestTutor";
import { StickyActions, TutorResultCard } from "@/components/TutorResults";
import { SITE_URL } from "@/lib/config";
import { gradeLabel, parseClassParam } from "@/lib/filters";
import { DICT, useT } from "@/lib/i18n";
import { LEVELS, type Level, type MatchQuery } from "@/lib/match";
import { subjectLabel } from "@/lib/subjects";

// Search-engine landing pages: /tutors/school/<slug>/class-10/maths or /tutors/area/<slug>/... (optionally ?level=struggling).
// Server-rendered. Placeholder places and pages with no tutors are served but marked noindex.

interface Place {
  kind: "school" | "society";
  name: string;
  slug: string;
  area: string;
  is_placeholder: boolean;
}

export const Route = createFileRoute("/tutors/$kind/$place/$cls/$subject")({
  validateSearch: (s: Record<string, unknown>): { level?: Level } =>
    (LEVELS as readonly string[]).includes(String(s["level"])) ? { level: s["level"] as Level } : {},
  loaderDeps: ({ search }) => ({ level: search.level }),
  loader: async ({ params, deps }) => {
    // Areas live in the "society" list. /tutors/area/... is the public URL; /tutors/society/... still works.
    const kind = params.kind === "area" ? "society" : params.kind;
    const grade = parseClassParam(params.cls);
    const subject = params.subject.toLowerCase().replace(/-/g, "_");
    if ((kind !== "school" && kind !== "society") || grade === null || !/^[a-z0-9_]{2,40}$/.test(subject) || !/^[a-z0-9-]{2,80}$/.test(params.place)) {
      throw notFound();
    }
    // Loaders ship in the first-load bundle, so the database client is fetched here, when needed.
    const [{ supabase }, { searchTutors }] = await Promise.all([import("@/lib/pending-database"), import("@/lib/search")]);
    const { data, error } = await supabase.rpc("get_place", { _kind: kind, _slug: params.place });
    if (error) throw error;
    const place = data as unknown as Place | null;
    if (!place) throw notFound();
    const q: MatchQuery = { [kind]: place.slug, grade, subject, ...(deps.level ? { level: deps.level } : {}) };
    const result = await searchTutors(q, 30);
    return { place, q, result, path: `/tutors/${kind === "society" ? "area" : kind}/${place.slug}/${params.cls}/${params.subject.toLowerCase()}` };
  },
  notFoundComponent: () => (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">{DICT.en.pf.notFoundTitle}</h1>
      <Link to="/" className="mt-4 inline-block font-semibold text-primary underline">
        Jukora
      </Link>
    </main>
  ),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Page not found — Jukora" }, { name: "robots", content: "noindex" }] };
    const { place, q, result, path } = loaderData;
    const en = DICT.en;
    const subject = subjectLabel(q.subject ?? "", "en");
    const cls = gradeLabel(en, q.grade);
    const title = `${en.results.seoTitle(subject, cls, place.name)} | Jukora`;
    const desc = en.results.seoIntro(subject, cls, place.name);
    const canonical = `${SITE_URL}${path}`;
    const indexable = !place.is_placeholder && result.total > 0;
    const itemList = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: en.results.seoTitle(subject, cls, place.name),
      numberOfItems: result.results.length,
      itemListElement: result.results.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/t/${c.slug}`,
        name: c.name,
      })),
    };
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: canonical },
        ...(indexable ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: indexable ? [{ type: "application/ld+json", children: JSON.stringify(itemList) }] : [],
    };
  },
  component: SeoPage,
});

function SeoPage() {
  const { place, q, result } = Route.useLoaderData();
  const { t, lang } = useT();
  const r = t.results;
  const subject = subjectLabel(q.subject ?? "", lang);
  const cls = gradeLabel(t, q.grade);
  const all = [...result.results, ...result.alternatives];
  return (
    <div className="min-h-screen bg-washi pb-28">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto max-w-3xl space-y-5 px-4">
        <div className="space-y-2">
          <h1 className="text-balance text-2xl font-extrabold sm:text-3xl">{r.seoTitle(subject, cls, place.name)}</h1>
          <p className="text-muted-foreground">{r.seoIntro(subject, cls, place.name)}</p>
          {q.level && <p className="text-sm font-medium">{r.levelParam(t.find.levels[q.level]?.[0] ?? q.level)}</p>}
          <Link to="/find" search={q} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">
            {r.seoAll}
          </Link>
        </div>
        {result.results.length > 0 ? (
          <ol className="space-y-4">
            {result.results.map((c, i) => (
              <li key={c.slug}>
                <TutorResultCard c={c} q={q} rank={i + 1} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-ink bg-yuzu-soft bg-grid p-6 font-semibold text-center">{r.seoEmpty}</p>
        )}
        {result.alternatives.length > 0 && (
          <section className="space-y-3 pt-4">
            <h2 className="text-xl font-bold">{r.altTitle}</h2>
            <ol className="space-y-4">
              {result.alternatives.map((c) => (
                <li key={c.slug}>
                  <TutorResultCard c={c} q={q} />
                </li>
              ))}
            </ol>
          </section>
        )}
        {result.total < 5 && <RequestTutor q={q} />}
      </main>
      <StickyActions top={all[0]} q={q} />
    </div>
  );
}
