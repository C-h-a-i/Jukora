import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/lib/app-data";
import { fmtDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — FeeBook" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { data } = useAppData();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-pending"],
    enabled: !!data?.isAdmin,
    queryFn: async () => {
      const { data: rows, error } = await supabase
        .from("subscription_payments")
        .select("*")
        .eq("status", "pending")
        .order("created_at");
      if (error) throw error;
      return Promise.all(
        rows.map(async (r) => {
          let url: string | null = null;
          if (r.screenshot_path) {
            const s = await supabase.storage.from("payment-proofs").createSignedUrl(r.screenshot_path, 3600);
            url = s.data?.signedUrl ?? null;
          }
          return { ...r, url };
        }),
      );
    },
  });

  async function review(id: string, approve: boolean) {
    const { error } = await supabase.rpc("review_subscription_payment", { _payment_id: id, _approve: approve });
    if (error) { toast.error(error.message); return; }
    toast.success(approve ? "Approved — active for 30 days" : "Rejected");
    qc.invalidateQueries({ queryKey: ["admin-pending"] });
  }

  return (
    <AppShell title="Pending payments">
      {!data?.isAdmin ? (
        <Card className="text-center text-muted-foreground">This page is only for the FeeBook admin.</Card>
      ) : q.isLoading ? (
        <p className="text-center text-muted-foreground">Loading…</p>
      ) : !q.data?.length ? (
        <Card className="text-center text-muted-foreground">No pending payments.</Card>
      ) : (
        <div className="space-y-3">
          {q.data.map((p) => (
            <Card key={p.id} className="space-y-2">
              <p className="font-semibold">{p.user_name || "(no name)"}</p>
              <p className="text-sm text-muted-foreground">{p.user_email}</p>
              {p.utr && <p className="text-sm">UTR: <b className="font-mono">{p.utr}</b></p>}
              <p className="text-xs text-muted-foreground">{fmtDateTime(p.created_at)} · ₹{p.amount}</p>
              {p.url && (
                <a href={p.url} target="_blank" rel="noreferrer">
                  <img src={p.url} alt="Payment screenshot" className="max-h-64 rounded-lg border" />
                </a>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button onClick={() => review(p.id, true)}>Approve</Button>
                <Button variant="outline" onClick={() => review(p.id, false)}>Reject</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
