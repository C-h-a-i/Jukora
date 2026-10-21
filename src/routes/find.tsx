import { createFileRoute, Link } from "@tanstack/react-router";
import { parseMatchQuery } from "@/lib/match";

// Results page. Phase 2 replaces this placeholder with ranked tutor results.
export const Route = createFileRoute("/find")({
  validateSearch: (s: Record<string, unknown>) => parseMatchQuery(s),
  head: () => ({ meta: [{ title: "Tutors for your child — FeeBook" }, { name: "robots", content: "noindex" }] }),
  component: FindPage,
});

function FindPage() {
  const q = Route.useSearch();
  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-10">
      <pre className="rounded-xl bg-card p-4 text-sm">{JSON.stringify(q, null, 2)}</pre>
      <Link to="/" search={{ ...q, step: 1 }} className="font-semibold text-primary underline">
        Change answers
      </Link>
    </main>
  );
}
