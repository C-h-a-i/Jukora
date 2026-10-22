import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { rupees, upiLink } from "@/lib/format";
import { isLang, LANGS, PAY_PAGE } from "@/lib/lang";

// Public page that parents open from a WhatsApp reminder.
// The link carries only the amount and a short note; the tutor's name and UPI ID
// come from the tutor's FeeBook profile, so a link can't be edited to pay someone else.
export const Route = createFileRoute("/p/$tutorId")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => {
    const a = Math.round(Number(s["a"]));
    return {
      a: Number.isFinite(a) && a > 0 && a <= 1_000_000 ? a : undefined,
      n: typeof s["n"] === "string" ? s["n"].slice(0, 50) : undefined,
      l: isLang(s["l"]) ? s["l"] : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Pay tuition fee — FeeBook" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PayFeePage,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function PayFeePage() {
  const { tutorId } = Route.useParams();
  const { a: amount, n: note, l } = Route.useSearch();
  const lang = l ?? "en";
  const t = PAY_PAGE[lang];

  const q = useQuery({
    queryKey: ["pay-info", tutorId],
    enabled: UUID.test(tutorId),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_pay_info", { _tutor: tutorId });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const info = q.data;

  return (
    <main className="min-h-screen bg-background px-4 py-8" lang={lang}>
      <div className="mx-auto max-w-md space-y-4">
        {/* Language: starts in the tutor's message language, the parent can switch. */}
        <div role="group" aria-label="Language / ಭಾಷೆ / भाषा" className="flex justify-end">
          <div className="inline-flex rounded-full border bg-card p-0.5 text-sm">
            {LANGS.map((x) => (
              <Link
                key={x.code}
                to="/p/$tutorId"
                params={{ tutorId }}
                search={{ a: amount, n: note, l: x.code }}
                replace
                aria-current={lang === x.code ? "true" : undefined}
                className={`inline-flex min-h-10 min-w-11 items-center justify-center rounded-full px-3 font-semibold ${
                  lang === x.code ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {x.code === "en" ? "EN" : x.native}
              </Link>
            ))}
          </div>
        </div>
        {!UUID.test(tutorId) || (!q.isLoading && !info) ? (
          <div className="rounded-3xl border bg-card p-6 text-center">
            <h1 className="font-display text-lg font-bold">{t.invalidTitle}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{t.invalidBody}</p>
          </div>
        ) : q.isLoading ? (
          <div className="h-72 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none" aria-busy="true" aria-label={t.loading} />
        ) : (
          info && (
            <>
              <div className="space-y-4 rounded-3xl border bg-card p-6 text-center">
                {/* "Fee for / Asha Rao" is the page's heading. */}
                <h1>
                  <span className="block text-sm font-normal text-muted-foreground">{t.feeFor}</span>
                  <span className="mt-4 block font-display text-2xl font-bold">{info.name || t.yourTutor}</span>
                </h1>
                {amount && <p className="font-display text-4xl font-extrabold text-primary">{rupees(amount)}</p>}
                {note && <p className="text-sm text-muted-foreground">{note}</p>}

                <Button asChild size="lg" className="w-full">
                  <a href={upiLink({ upiId: info.upi_id, name: info.name, amount, note })}>
                    <Smartphone /> {t.payWith(amount ? rupees(amount) : "")}
                  </a>
                </Button>

                <div className="rounded-2xl bg-secondary p-3">
                  <p className="text-xs text-muted-foreground">{t.orPayTo}</p>
                  <button
                    className="inline-flex items-center gap-2 break-all font-display text-base font-bold"
                    onClick={() => {
                      navigator.clipboard?.writeText(info.upi_id);
                      toast.success(t.copied);
                    }}
                  >
                    {info.upi_id} <Copy className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
                <ShieldCheck className="size-5 shrink-0 text-primary" />
                <p>{t.safety(info.name || t.yourTutor)}</p>
              </div>
            </>
          )
        )}

        <p className="pt-4 text-center text-xs text-muted-foreground">
          {t.sentBefore}
          <Link to="/" className="font-semibold text-primary">
            FeeBook
          </Link>
          {t.sentAfter} · {t.tagline}
        </p>
      </div>
    </main>
  );
}
