import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Copy, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { rupees, upiLink } from "@/lib/format";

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
  const { a: amount, n: note } = Route.useSearch();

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
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-md space-y-4">
        {!UUID.test(tutorId) || (!q.isLoading && !info) ? (
          <div className="rounded-3xl border bg-card p-6 text-center">
            <p className="font-display text-lg font-bold">This payment link isn't valid</p>
            <p className="mt-2 text-sm text-muted-foreground">Please ask your tutor to send the reminder again.</p>
          </div>
        ) : q.isLoading ? (
          <p className="text-center text-muted-foreground">Loading…</p>
        ) : (
          info && (
            <>
              <div className="space-y-4 rounded-3xl border bg-card p-6 text-center">
                <p className="text-sm text-muted-foreground">Tuition fee for</p>
                <p className="font-display text-2xl font-bold">{info.name || "Your tutor"}</p>
                {amount && <p className="font-display text-4xl font-extrabold text-primary">{rupees(amount)}</p>}
                {note && <p className="text-sm text-muted-foreground">{note}</p>}

                <Button asChild size="lg" className="w-full">
                  <a href={upiLink({ upiId: info.upi_id, name: info.name, amount, note })}>
                    <Smartphone /> Pay {amount ? rupees(amount) : ""} with UPI app
                  </a>
                </Button>

                <div className="rounded-2xl bg-secondary p-3">
                  <p className="text-xs text-muted-foreground">Or pay to this UPI ID</p>
                  <button
                    className="inline-flex items-center gap-2 break-all font-display text-base font-bold"
                    onClick={() => {
                      navigator.clipboard?.writeText(info.upi_id);
                      toast.success("UPI ID copied");
                    }}
                  >
                    {info.upi_id} <Copy className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
                <ShieldCheck className="size-5 shrink-0 text-primary" />
                <p>
                  The money goes directly to {info.name || "your tutor"}. Check that the name shown in your UPI app is
                  correct before paying, and let your tutor know once you have paid.
                </p>
              </div>
            </>
          )
        )}

        <p className="pt-4 text-center text-xs text-muted-foreground">
          Sent with{" "}
          <Link to="/" className="font-semibold text-primary">
            FeeBook
          </Link>{" "}
          · Fee tracking for tutors
        </p>
      </div>
    </div>
  );
}
