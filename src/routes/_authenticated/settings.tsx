import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PLAN_PRICE } from "@/lib/config";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BarChart3, Globe, ShieldCheck, Trash2 } from "lucide-react";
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
import { useT } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — FeeBook" }] }),
  component: SettingsPage,
});


function SettingsPage() {
  const { data, access, usesBatches } = useAppData();
  const { t, locale } = useT();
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
    if (error) { toast.error(t.couldNotSave); return; }
    toast.success(t.saved);
    refresh();
  }
  function saveUpi() {
    const v = upi.trim();
    if (v && !isValidUpiId(v)) {
      toast.error(t.upiInvalid);
      return;
    }
    updateProfile({ upi_id: v || null });
  }
  async function addBatch() {
    if (!batchName.trim()) return;
    const { error } = await supabase.from("batches").insert({ name: batchName.trim() });
    if (error) { toast.error(t.couldNotAddBatch); return; }
    setBatchName("");
    refresh();
  }
  async function removeBatch(id: string) {
    const { error } = await supabase.from("batches").delete().eq("id", id);
    if (error) { toast.error(t.couldNotRemoveBatch); return; }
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
    <AppShell title={t.settings}>
      {data && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h2 className="font-bold">{t.appLanguage}</h2>
            <LanguageSwitcher />
          </Card>

          <Card className="space-y-3">
            <h2 className="font-bold">{t.plan}</h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t.statusLabel}</span>
              <b>{t.planStatus[access.mode]}</b>
            </div>
            {access.mode === "free" && <p className="text-sm text-muted-foreground">{t.freePlanNote}</p>}
            {access.mode === "trial" && access.endsAt && <Line label={t.trialEnds} value={fmtDate(access.endsAt, locale)} />}
            {sub?.paid_until && <Line label={t.paidMonthEnds} value={fmtDate(sub.paid_until, locale)} />}
            {access.mode === "pending" && access.endsAt && <Line label={t.verifyingUntil} value={fmtDate(access.endsAt, locale)} />}
            {access.mode !== "pending" && access.mode !== "free" && (
              <Button asChild className="w-full"><Link to="/pay">{t.renewPrice(PLAN_PRICE)}</Link></Button>
            )}
          </Card>

          <Button asChild className="w-full justify-start"><Link to="/profile"><Globe /> {t.pf.navTitle}</Link></Button>
          <InstallSetting />
          <Button asChild variant="outline" className="w-full justify-start"><Link to="/summary"><BarChart3 /> {t.monthlySummary}</Link></Button>
          {data.isAdmin && (
            <Button asChild variant="outline" className="w-full justify-start"><Link to="/admin"><ShieldCheck /> Admin</Link></Button>
          )}

          <Card className="space-y-3">
            <h2 className="font-bold">{t.profile}</h2>
            <div className="space-y-1.5">
              <Label htmlFor="full-name">{t.nameInMessages}</Label>
              <div className="flex gap-2">
                <Input id="full-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
                <Button onClick={() => updateProfile({ full_name: name.trim() })}>{t.save}</Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="upi">{t.upiLabel}</Label>
              <div className="flex gap-2">
                <Input
                  id="upi"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value.replace(/\s/g, ""))}
                  placeholder="e.g. 98xxxxxxxx@ybl"
                  autoCapitalize="none"
                  className="h-11"
                />
                <Button onClick={saveUpi}>{t.save}</Button>
              </div>
              <p className="text-sm text-muted-foreground">{t.upiHelp}</p>
            </div>
            <div className="space-y-1.5" role="group" aria-labelledby="msg-lang-label">
              <Label id="msg-lang-label">{t.msgLanguage}</Label>
              <div className="grid grid-cols-3 gap-2">
                {LANGS.map((l) => (
                  <Button
                    key={l.code}
                    variant={(data.profile?.message_language ?? "en") === l.code ? "default" : "outline"}
                    aria-pressed={(data.profile?.message_language ?? "en") === l.code}
                    onClick={() => updateProfile({ message_language: l.code })}
                  >
                    {l.native}
                  </Button>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{t.msgLanguageHelp}</p>
            </div>
            <p className="text-sm text-muted-foreground">{data.profile?.email}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["tutor", "centre"] as const).map((ut) => (
                <Button key={ut} variant={data.profile?.user_type === ut ? "default" : "outline"} onClick={() => updateProfile({ user_type: ut })}>
                  {ut === "tutor" ? t.independentTutor : t.tuitionCentre}
                </Button>
              ))}
            </div>
            {data.profile?.user_type === "tutor" && (
              <div className="flex items-center justify-between">
                <Label htmlFor="be">{t.useBatches}</Label>
                <Switch id="be" checked={data.profile.batches_enabled} onCheckedChange={(v) => updateProfile({ batches_enabled: v })} />
              </div>
            )}
          </Card>

          {usesBatches && (
            <Card className="space-y-3">
              <h2 className="font-bold">{t.batches}</h2>
              {data.batches.map((b) => (
                <div key={b.id} className="flex items-center justify-between">
                  <span>{b.name}</span>
                  <Button variant="ghost" size="icon" aria-label={t.removeBatch(b.name)} onClick={() => guard(() => removeBatch(b.id))}><Trash2 /></Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} placeholder={t.batchPh} className="h-11" />
                <Button onClick={() => guard(addBatch)}>{t.add}</Button>
              </div>
            </Card>
          )}

          <Button variant="ghost" className="w-full text-destructive" onClick={signOut}>{t.logOut}</Button>
          <p className="pb-2 text-center text-xs text-muted-foreground">
            <Link to="/privacy" className="underline">{t.privacyPolicy}</Link> · <Link to="/terms" className="underline">{t.terms}</Link>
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
