import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/pending-database";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PLAN_PRICE } from "@/lib/config";
import { useAppData } from "@/lib/app-data";
import { fmtDateTime } from "@/lib/format";
import { subjectLabel } from "@/lib/subjects";
import { useState } from "react";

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
    <AppShell title="Admin">
      {data?.isAdmin && <BillingSwitch enabled={data.billingEnabled} />}
      {data?.isAdmin && <DemandHeatmap />}
      {data?.isAdmin && <ReviewQueue />}
      <h2 className="pb-2 pt-6 text-lg font-bold">Pending payments</h2>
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
                  <img src={p.url} alt="Payment screenshot" loading="lazy" decoding="async" className="max-h-64 rounded-lg border" />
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

/**
 * Where parents are asking for tutors (last N days) vs. how many live tutors could serve them.
 * Darker rows = more demand; "No tutors" rows are where to recruit next.
 */
function DemandHeatmap() {
  const [days, setDays] = useState(90);
  const q = useQuery({
    queryKey: ["demand-heatmap", days],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("demand_heatmap", { _days: days });
      if (error) throw error;
      return data ?? [];
    },
  });
  const max = Math.max(1, ...(q.data ?? []).map((r) => Number(r.leads)));
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Parent demand</h2>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="h-11 rounded-lg border bg-background px-2 text-sm" aria-label="Period">
          <option value={30}>30 days</option>
          <option value={90}>90 days</option>
          <option value={365}>1 year</option>
        </select>
      </div>
      {q.isPending ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : q.isError ? (
        <p className="text-sm text-destructive">Couldn't load (has migration 0016 been applied?)</p>
      ) : !q.data.length ? (
        <p className="text-sm text-muted-foreground">No requests from parents yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="p-2 font-medium">Place</th>
                <th className="p-2 font-medium">Subject</th>
                <th className="p-2 font-medium">Class</th>
                <th className="p-2 text-right font-medium">Requests</th>
                <th className="p-2 text-right font-medium">Open</th>
                <th className="p-2 text-right font-medium">Tutors</th>
              </tr>
            </thead>
            <tbody>
              {q.data.map((r, i) => (
                <tr key={i} className="border-t" style={{ background: `color-mix(in oklab, var(--primary) ${Math.round((Number(r.leads) / max) * 22)}%, transparent)` }}>
                  <td className="p-2">
                    {r.place_name}
                    {r.area && <span className="block text-xs text-muted-foreground">{r.area}</span>}
                  </td>
                  <td className="p-2">{subjectLabel(r.subject, "en")}</td>
                  <td className="p-2">{r.band}</td>
                  <td className="p-2 text-right font-semibold">{r.leads}</td>
                  <td className="p-2 text-right">{r.open_leads}</td>
                  <td className={`p-2 text-right ${Number(r.tutors) === 0 ? "font-semibold text-destructive" : ""}`}>{Number(r.tutors) === 0 ? "No tutors" : r.tutors}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

/** Reviews held automatically (phone/link, or 3+ reports) and reported reviews, for the admin to check. */
function ReviewQueue() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["review-queue"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("review_queue");
      if (error) throw error;
      return data ?? [];
    },
  });
  async function act(id: string, action: "publish" | "remove") {
    const { error } = await supabase.rpc("moderate_review", { _review_id: id, _action: action });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(action === "publish" ? "Published" : "Removed");
    qc.invalidateQueries({ queryKey: ["review-queue"] });
  }
  return (
    <Card className="mt-4 space-y-3">
      <h2 className="text-lg font-bold">Reviews to check</h2>
      {q.isPending ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : q.isError ? (
        <p className="text-sm text-destructive">Couldn't load (has migration 0020 been applied?)</p>
      ) : !q.data.length ? (
        <p className="text-sm text-muted-foreground">Nothing to check.</p>
      ) : (
        q.data.map((r) => (
          <div key={r.id} className="space-y-2 rounded-xl border p-3">
            <p className="text-sm">
              <b>{r.tutor_name}</b> {r.tutor_slug && <span className="text-muted-foreground">/t/{r.tutor_slug}</span>} · {"★".repeat(r.rating)}
            </p>
            <p className="text-xs font-semibold text-warning-foreground">
              {r.status === "held" ? `Held: ${r.hold_reason ?? ""}` : "Published"} · {r.report_count} report(s)
              {r.reasons.length > 0 && ` · "${r.reasons.join('", "')}"`}
            </p>
            {r.body && <p className="whitespace-pre-line text-sm">{r.body}</p>}
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" className="h-11" onClick={() => act(r.id, "publish")}>Publish</Button>
              <Button size="sm" variant="outline" className="h-11" onClick={() => act(r.id, "remove")}>Remove</Button>
            </div>
          </div>
        ))
      )}
    </Card>
  );
}

/** The one switch for the paid plan. Off = FeeBook is free for everyone. */
function BillingSwitch({ enabled }: { enabled: boolean }) {
  const qc = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [days, setDays] = useState("30");
  const [busy, setBusy] = useState(false);

  async function set(on: boolean) {
    const n = Number(days);
    if (on && (!Number.isInteger(n) || n < 0 || n > 365)) {
      toast.error("Trial days must be a whole number from 0 to 365");
      return;
    }
    setBusy(true);
    const { data: r, error } = await supabase.rpc("set_billing", { _enabled: on, _trial_days: on ? n : 30 });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(on ? `Billing is on. ${r?.trials_started ?? 0} tutors got a ${n}-day trial.` : "Billing is off. FeeBook is free for everyone.");
    setConfirming(false);
    qc.invalidateQueries({ queryKey: ["app"] });
    qc.invalidateQueries({ queryKey: ["billing"] });
  }

  return (
    <Card className="mb-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Billing</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${enabled ? "bg-warning-soft text-warning-foreground" : "bg-primary-soft text-primary"}`}>
          {enabled ? `On · ₹${PLAN_PRICE}/month` : "Off · free for everyone"}
        </span>
      </div>
      {enabled ? (
        <>
          <p className="text-sm text-muted-foreground">
            Tutors need a trial or a paid month to add or edit, and to show up in search. Turning billing off makes
            FeeBook free for everyone again straight away. Nobody's trial or paid month is changed.
          </p>
          <Button variant="outline" className="h-11 w-full" disabled={busy} onClick={() => set(false)}>
            Turn billing off (make FeeBook free)
          </Button>
        </>
      ) : !confirming ? (
        <>
          <p className="text-sm text-muted-foreground">
            FeeBook is free: no prices, trials or payment screens, and every published tutor shows in search.
          </p>
          <Button variant="outline" className="h-11 w-full" onClick={() => setConfirming(true)}>
            Turn on the paid plan…
          </Button>
        </>
      ) : (
        <div className="space-y-3 rounded-xl bg-warning-soft p-3">
          <p className="text-sm">
            Every tutor without a paid month gets a free trial starting now. When it ends, they must pay ₹{PLAN_PRICE}
            to keep editing and to stay in search. The site promises at least 30 days.
          </p>
          <div className="space-y-1">
            <Label htmlFor="trial-days">Trial days for existing tutors</Label>
            <Input id="trial-days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ""))} className="h-11" />
          </div>
          {Number(days) < 30 && <p className="text-sm font-semibold text-destructive">Under 30 days breaks the promise in the Terms.</p>}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" className="h-11" onClick={() => setConfirming(false)}>Cancel</Button>
            <Button className="h-11" disabled={busy} onClick={() => set(true)}>Yes, start billing</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
