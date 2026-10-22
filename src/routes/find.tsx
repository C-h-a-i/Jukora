import { useQuery } from "@tanstack/react-query";
import { Logo } from "@/components/Brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RequestTutor } from "@/components/RequestTutor";
import { CardSkeleton, StickyActions, TutorResultCard } from "@/components/TutorResults";
import { filterChips, withoutChip } from "@/lib/filters";
import { DICT, useT } from "@/lib/i18n";
import { parseMatchQuery } from "@/lib/match";
import { searchTutors } from "@/lib/search";

// Parent search results: /find?school=…&grade=10&subject=maths&level=struggling…
export const Route = createFileRoute("/find")({
  validateSearch: (s: Record<string, unknown>) => parseMatchQuery(s),
  head: () => ({ meta: [{ title: DICT.en.find.metaTitle }, { name: "robots", content: "noindex" }] }),
  component: FindPage,
});

function FindPage() {
  const q = Route.useSearch();
  const { t, lang } = useT();
  const r = t.results;
  const res = useQuery({ queryKey: ["search_tutors", q], queryFn: () => searchTutors(q, 30), staleTime: 60_000 });
  const data = res.data;
  const placeName = data?.results[0]?.place_name ?? data?.alternatives[0]?.place_name ?? null;
  const chips = filterChips(t, lang, q, placeName);

  return (
    <div className="min-h-screen bg-washi pb-28">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4">
        <div className="space-y-3">
          <Link to="/" search={{ ...q, step: 1 }} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
            <ArrowLeft className="size-4" aria-hidden />
            {r.editAnswers}
          </Link>
          <h1 className="text-2xl font-extrabold sm:text-3xl" aria-live="polite">
            {res.isPending ? r.loading : data ? (data.total > 0 ? r.found(data.total) : r.none) : r.error}
          </h1>
          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <li key={c.key}>
                  <Link
                    to="/find"
                    search={withoutChip(q, c.key)}
                    className="inline-flex min-h-11 items-center gap-1.5 press rounded-full border-2 border-ink bg-card px-3.5 text-sm font-bold shadow-sticker"
                    aria-label={r.removeFilter(c.label)}
                  >
                    {c.label}
                    <X className="size-3.5 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {res.isPending && (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        )}

        {res.isError && (
          <div className="rounded-2xl border-2 border-dashed border-ink bg-yuzu-soft bg-grid p-6 font-semibold text-center">
            <p>{r.error}</p>
            <Button className="mt-3 h-11" onClick={() => res.refetch()}>
              {r.retry}
            </Button>
          </div>
        )}

        {data && data.results.length > 0 && (
          <ol className="space-y-4">
            {data.results.map((c, i) => (
              <li key={c.slug}>
                <TutorResultCard c={c} q={q} rank={i + 1} />
              </li>
            ))}
          </ol>
        )}

        {data && data.alternatives.length > 0 && (
          <section className="space-y-3 pt-4" aria-labelledby="alt-title">
            <h2 id="alt-title" className="text-xl font-bold">
              {r.altTitle}
            </h2>
            <p className="text-sm text-muted-foreground">{r.altHelp}</p>
            <ol className="space-y-4">
              {data.alternatives.map((c) => (
                <li key={c.slug}>
                  <TutorResultCard c={c} q={q} />
                </li>
              ))}
            </ol>
          </section>
        )}

        {data && data.total < 5 && <RequestTutor q={q} />}
      </main>

      <StickyActions top={data?.results[0]} q={q} />
    </div>
  );
}
