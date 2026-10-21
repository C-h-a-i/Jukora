import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PLAN_PRICE } from "@/lib/config";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BarChart3, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppData, useRefresh, useWriteGuard } from "@/lib/app-data";
import { InstallSetting } from "@/components/InstallApp";
import { fmtDate, isValidUpiId } from "@/lib/format";
import { LANGS } from "@/lib/lang";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — FeeBook" }] }),
  component: SettingsPage,
});

const statusLabel = { trial: "Free trial", pending: "Payment pending", active: "Active", expired: "Expired" };

function SettingsPage() {
  const { data, access, usesBatches } = useAppData();
  const refresh = useRefresh();
  const guard = useWriteGuard();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [batchName, setBatchName] = useState("");
  const [upi, setUpi] = useState("");
  useEffect(() => setName(data?.profile?.full_name ?? ""), [data?.profile?.full_name]);
  useEffect(() => setUpi(data?.profile?.upi_id ?? ""), [data?.profile?.upi_id]);

  async function updateProfile(patch: {
    full_name?: string;
    user_type?: "tutor" | "centre";
    batches_enabled?: boolean;
    upi_id?: string | null;
    message_language?: string;
  }) {
    const { error } = await supabase.from("profiles").update(patch).eq("id", data!.userId);
    if (error) { toast.error("Could not save"); return; }
    toast.success("Saved");
    refresh();
  }
  function saveUpi() {
    const v = upi.trim();
    if (v && !isValidUpiId(v)) {
      toast.error("That doesn't look like a UPI ID. It should look like name@okhdfcbank or 98xxxxxxxx@ybl");
      return;
    }
    updateProfile({ upi_id: v || null });
  }
  async function addBatch() {
    if (!batchName.trim()) return;
    const { error } = await supabase.from("batches").insert({ name: batchName.trim() });
    if (error) { toast.error("Could not add batch"); return; }
    setBatchName("");
    refresh();
  }
  async function removeBatch(id: string) {
    const { error } = await supabase.from("batches").delete().eq("id", id);
    if (error) { toast.error("Could not remove batch"); return; }
    refresh();
  }
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const sub = data?.subscription;
  return (
    <AppShell title="Settings">
      {data && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="font-bold">Plan</h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status</span>
              <b>{statusLabel[access.mode]}</b>
            </div>
            {access.mode === "trial" && access.endsAt && <Line label="Trial ends" value={fmtDate(access.endsAt)} />}
            {sub?.paid_until && <Line label="Paid month ends" value={fmtDate(sub.paid_until)} />}
            {access.mode === "pending" && access.endsAt && <Line label="Verifying until" value={fmtDate(access.endsAt)} />}
            {access.mode !== "pending" && (
              <Button asChild className="w-full"><Link to="/pay">Renew — ₹{PLAN_PRICE}</Link></Button>
            )}
          </Card>

          <InstallSetting />
          <Button asChild variant="outline" className="w-full justify-start"><Link to="/summary"><BarChart3 /> Monthly summary</Link></Button>
          {data.isAdmin && (
            <Button asChild variant="outline" className="w-full justify-start"><Link to="/admin"><ShieldCheck /> Admin: pending payments</Link></Button>
          )}

          <Card className="space-y-3">
            <h2 className="font-bold">Profile</h2>
            <div className="space-y-1.5">
              <Label>Your name (shown in WhatsApp messages)</Label>
              <div className="flex gap-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
                <Button onClick={() => updateProfile({ full_name: name.trim() })}>Save</Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="upi">Your UPI ID (for parents to pay you)</Label>
              <div className="flex gap-2">
                <Input
                  id="upi"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value.replace(/\s/g, ""))}
                  placeholder="e.g. 98xxxxxxxx@ybl"
                  autoCapitalize="none"
                  className="h-11"
                />
                <Button onClick={saveUpi}>Save</Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Reminders will include a "Pay now" link that opens the parent's UPI app with the exact amount filled in.
                Parents will see your name and this UPI ID.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label>Language for messages to parents</Label>
              <div className="grid grid-cols-3 gap-2">
                {LANGS.map((l) => (
                  <Button
                    key={l.code}
                    variant={(data.profile?.message_language ?? "en") === l.code ? "default" : "outline"}
                    onClick={() => updateProfile({ message_language: l.code })}
                  >
                    {l.native}
                  </Button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                Reminders, receipts and the payment page. You can also choose a different language for each student.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">{data.profile?.email}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["tutor", "centre"] as const).map((t) => (
                <Button key={t} variant={data.profile?.user_type === t ? "default" : "outline"} onClick={() => updateProfile({ user_type: t })}>
                  {t === "tutor" ? "Independent tutor" : "Tuition centre"}
                </Button>
              ))}
            </div>
            {data.profile?.user_type === "tutor" && (
              <div className="flex items-center justify-between">
                <Label htmlFor="be">Use batches</Label>
                <Switch id="be" checked={data.profile.batches_enabled} onCheckedChange={(v) => updateProfile({ batches_enabled: v })} />
              </div>
            )}
          </Card>

          {usesBatches && (
            <Card className="space-y-3">
              <h2 className="font-bold">Batches</h2>
              {data.batches.map((b) => (
                <div key={b.id} className="flex items-center justify-between">
                  <span>{b.name}</span>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${b.name}`} onClick={() => guard(() => removeBatch(b.id))}><Trash2 /></Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} placeholder="e.g. Class 10 Evening" className="h-11" />
                <Button onClick={() => guard(addBatch)}>Add</Button>
              </div>
            </Card>
          )}

          <Button variant="ghost" className="w-full text-destructive" onClick={signOut}>Log out</Button>
          <p className="pb-2 text-center text-xs text-muted-foreground">
            <Link to="/privacy" className="underline">Privacy Policy</Link> · <Link to="/terms" className="underline">Terms</Link>
          </p>
        </div>
      )}
    </AppShell>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <b>{value}</b>
    </div>
  );
}
