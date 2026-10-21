import { useState } from "react";
import { BadgeCheck, Flag, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/lib/i18n";
import type { PublicReviews } from "@/lib/reviews";
import { visitorId } from "@/lib/visitor";

export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? "fill-amber-400 text-amber-500" : "text-muted-foreground/40"}`} />
      ))}
    </span>
  );
}

/** Reviews on a tutor page. Listed only once there are 2+, with "N reviews from M invited". */
export function ReviewsSection({ data }: { data: PublicReviews | null }) {
  const { t, locale } = useT();
  const R = t.rv;
  const [reported, setReported] = useState<string[]>([]);

  const note = (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
      {R.verifiedNote}
    </p>
  );

  if (!data || data.count === 0) {
    return <p className="text-sm text-muted-foreground">{t.pf.reviewsEmpty}</p>;
  }
  if (data.reviews.length === 0) {
    return (
      <>
        <p className="text-sm text-muted-foreground">{R.fewYet(data.count)}</p>
        {note}
      </>
    );
  }

  async function report(id: string) {
    const who = visitorId();
    if (!who) return;
    // Limits (once per review, 10 a day per browser) are enforced by report_review().
    await supabase.rpc("report_review", { _review_id: id, _reporter: who, _reason: "" });
    setReported((x) => [...x, id]);
    toast(R.reported);
  }

  const tagCounts = Object.entries(data.tag_counts ?? {}).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {data.average != null && (
          <span className="flex items-center gap-2">
            <span className="font-display text-3xl font-extrabold">{data.average.toFixed(1)}</span>
            <Stars value={data.average} size="size-5" />
            <span className="sr-only">{R.stars(data.average)}</span>
          </span>
        )}
        <span className="text-sm font-medium text-muted-foreground">{R.summary(data.count, data.invited)}</span>
      </div>
      {tagCounts.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tagCounts.map(([tag, n]) => (
            <li key={tag} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">
              {R.tags[tag] ?? tag} <span className="text-muted-foreground">· {n}</span>
            </li>
          ))}
        </ul>
      )}
      {note}
      <ul className="divide-y">
        {data.reviews.map((r) => (
          <li key={r.id} className="space-y-2 py-4 first:pt-0">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Stars value={r.rating} />
                <span className="sr-only">{R.stars(r.rating)}</span>
                <span className="text-xs text-muted-foreground">
                  {R.parentLabel(new Date(r.created_at).toLocaleDateString(locale, { month: "short", year: "numeric" }))}
                </span>
              </span>
              <button
                type="button"
                onClick={() => report(r.id)}
                disabled={reported.includes(r.id)}
                className="inline-flex min-h-11 items-center gap-1 px-2 text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"
              >
                <Flag className="size-3.5" aria-hidden /> {R.report}
              </button>
            </div>
            {r.tags.length > 0 && <p className="text-sm font-medium text-primary">{r.tags.map((x) => R.tags[x] ?? x).join(" · ")}</p>}
            {r.body && <p className="whitespace-pre-line">{r.body}</p>}
            {r.tutor_reply && (
              <div className="rounded-xl bg-secondary p-3 text-sm">
                <p className="font-semibold">{R.tutorReply}</p>
                <p className="whitespace-pre-line">{r.tutor_reply}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
