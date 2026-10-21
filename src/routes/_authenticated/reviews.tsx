import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { Stars } from "@/components/ReviewsSection";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/lib/i18n";
import type { Database } from "@/integrations/supabase/types";

type Review = Database["public"]["Tables"]["reviews"]["Row"];

// The tutor's reviews: read them and reply. Tutors can't edit or delete reviews.
export const Route = createFileRoute("/_authenticated/reviews")({
  head: () => ({ meta: [{ title: "Reviews — FeeBook" }] }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { t, locale } = useT();
  const R = t.rv;
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["my-reviews"],
    queryFn: async () => {
      const [r, i] = await Promise.all([
        supabase.from("reviews").select("*").order("created_at", { ascending: false }),
        supabase.from("review_invites").select("id", { count: "exact", head: true }),
      ]);
      if (r.error) throw r.error;
      return { reviews: r.data, invited: i.count ?? 0 };
    },
  });

  return (
    <AppShell title={R.myTitle}>
      <div className="space-y-3">
        {q.isPending ? (
          <div className="h-40 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" aria-hidden />
        ) : q.isError ? (
          <Card className="text-center text-muted-foreground">{t.couldNotLoad}</Card>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {R.summary(q.data.reviews.filter((r) => r.status === "published").length, q.data.invited)}
            </p>
            {q.data.reviews.length === 0 ? (
              <Card className="text-center text-muted-foreground">{R.myEmpty}</Card>
            ) : (
              q.data.reviews.map((r) => (
                <ReviewCard
                  key={r.id}
                  r={r}
                  date={new Date(r.created_at).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
                  onReplied={() => qc.invalidateQueries({ queryKey: ["my-reviews"] })}
                />
              ))
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

function ReviewCard({ r, date, onReplied }: { r: Review; date: string; onReplied: () => void }) {
  const { t } = useT();
  const R = t.rv;
  const [reply, setReply] = useState(r.tutor_reply ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { data, error } = await supabase.rpc("reply_to_review", { _review_id: r.id, _reply: reply });
    setSaving(false);
    if (error || !(data as { ok?: boolean } | null)?.ok) {
      toast.error(t.couldNotSave);
      return;
    }
    toast.success(R.replySaved);
    onReplied();
  }

  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Stars value={r.rating} />
        <span className="text-xs text-muted-foreground">{date}</span>
      </div>
      {r.status !== "published" && (
        <p className="rounded-lg bg-warning-soft px-2 py-1 text-xs font-semibold">{r.status === "held" ? R.statusHeld : R.statusRemoved}</p>
      )}
      {r.tags.length > 0 && <p className="text-sm font-medium text-primary">{r.tags.map((x) => R.tags[x] ?? x).join(" · ")}</p>}
      {r.body && <p className="whitespace-pre-line">{r.body}</p>}
      {r.status === "published" && (
        <div className="space-y-2 border-t pt-3">
          <Textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={600} rows={2} placeholder={R.replyPh} aria-label={R.tutorReply} />
          <Button size="sm" className="h-11" disabled={saving || reply.trim() === (r.tutor_reply ?? "")} onClick={save}>
            {R.saveReply}
          </Button>
        </div>
      )}
    </Card>
  );
}
