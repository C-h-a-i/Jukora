import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { supabase } from "@/lib/pending-database";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/lib/i18n";
import { REVIEW_TAGS, reviewHoldReason } from "@/lib/reviews";

// The parent's private review link: getfeebook.in/r/<token>. No sign-in. Never indexed.
export const Route = createFileRoute("/r/$token")({
  ssr: false,
  head: () => ({ meta: [{ title: "Review — FeeBook" }, { name: "robots", content: "noindex, nofollow" }, { name: "referrer", content: "no-referrer" }] }),
  component: ReviewPage,
});

interface InviteState {
  tutor_name: string;
  tutor_slug: string | null;
  can_write: boolean;
  can_edit: boolean;
  review: null | { rating: number; tags: string[]; body: string; status: string; created_at: string; edit_until: string; tutor_reply: string | null };
}

function ReviewPage() {
  const { token } = Route.useParams();
  const { t, locale } = useT();
  const R = t.rv;
  const q = useQuery({
    queryKey: ["review-invite", token],
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_review_invite", { _token: token });
      if (error) throw error;
      return (data as unknown as InviteState | null) ?? null;
    },
  });
  const inv = q.data;
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState<null | "posted" | "held" | "deleted">(null);

  useEffect(() => {
    if (inv?.review) {
      setRating(inv.review.rating);
      setTags(inv.review.tags);
      setBody(inv.review.body);
    }
  }, [inv?.review]);

  const fmt = (d: string) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating) return setMsg(R.needRating);
    setBusy(true);
    setMsg(null);
    const { data, error } = await supabase.rpc("submit_review", { _token: token, _rating: rating, _tags: tags, _body: body.trim() });
    setBusy(false);
    const r = (data ?? {}) as { ok?: boolean; held?: boolean; error?: string };
    if (error || !r.ok) {
      // "plan" = the tutor's plan has ended, so the link can't be used right now.
      return setMsg(r.error === "expired" || r.error === "plan" ? R.expired : r.error === "locked" ? R.locked : r.error === "rating" ? R.needRating : R.submitFailed);
    }
    setDone(r.held ? "held" : "posted");
    void q.refetch();
  }

  async function remove() {
    if (!window.confirm(R.removeConfirm)) return;
    setBusy(true);
    const { data } = await supabase.rpc("delete_my_review", { _token: token });
    setBusy(false);
    if ((data as { ok?: boolean } | null)?.ok) setDone("deleted");
    else setMsg(R.locked);
  }

  let content: React.ReactNode;
  if (q.isPending) {
    content = <div className="h-64 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" aria-hidden />;
  } else if (!inv) {
    content = <Notice text={R.invalid} />;
  } else if (done) {
    content = (
      <div className="space-y-4 rounded-3xl border bg-card p-6 text-center" role="status">
        <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden />
        <p className="text-lg font-semibold">{done === "posted" ? R.thanks : done === "held" ? R.held : R.deleted}</p>
        {done !== "deleted" && inv.review && <p className="text-sm text-muted-foreground">{R.editUntil(fmt(inv.review.edit_until))}</p>}
        {inv.tutor_slug && (
          <Link to="/t/$slug" params={{ slug: inv.tutor_slug }} className="inline-flex min-h-11 items-center font-semibold text-primary underline">
            {R.viewPage(inv.tutor_name)}
          </Link>
        )}
      </div>
    );
  } else if (!inv.can_write && !inv.can_edit) {
    content = <Notice text={inv.review ? R.locked : R.expired} />;
  } else {
    content = (
      <form onSubmit={submit} className="space-y-5 rounded-3xl border bg-card p-5" noValidate>
        <div>
          <h1 className="text-2xl font-extrabold">{R.title(inv.tutor_name)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{R.intro(inv.tutor_name)}</p>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{R.ratingLabel}</legend>
          <div className="flex gap-1" role="radiogroup" aria-label={R.ratingLabel}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={R.stars(n)}
                onClick={() => {
                  setRating(n);
                  setMsg(null);
                }}
                className="grid size-12 place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Star className={`size-9 ${n <= rating ? "fill-amber-400 text-amber-500" : "text-muted-foreground"}`} aria-hidden />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{R.tagsLabel}</legend>
          <div className="flex flex-wrap gap-2">
            {REVIEW_TAGS.map((tag) => {
              const on = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTags(on ? tags.filter((x) => x !== tag) : [...tags, tag])}
                  className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? "border-primary bg-primary-soft text-primary" : "bg-background"}`}
                >
                  {R.tags[tag]}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="space-y-1.5">
          <Label htmlFor="rv-body">{R.bodyLabel}</Label>
          <Textarea id="rv-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={4} placeholder={R.bodyPh} />
          <p className={`text-xs ${reviewHoldReason(body) ? "rounded-lg bg-warning-soft px-2 py-1 font-medium text-foreground" : "text-muted-foreground"}`} aria-live="polite">
            {R.noContact}
          </p>
        </div>
        {msg && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {msg}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {inv.review ? R.update : R.submit}
        </Button>
        {inv.review && (
          <>
            <p className="text-center text-sm text-muted-foreground">{R.editUntil(fmt(inv.review.edit_until))}</p>
            <Button type="button" variant="ghost" className="h-11 w-full text-destructive" disabled={busy} onClick={remove}>
              {R.remove}
            </Button>
          </>
        )}
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold text-primary">
          FeeBook
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto max-w-xl px-4 pb-16">{content}</main>
    </div>
  );
}

function Notice({ text }: { text: string }) {
  return <h1 className="rounded-3xl border bg-card p-8 text-center text-base font-normal text-muted-foreground">{text}</h1>;
}
