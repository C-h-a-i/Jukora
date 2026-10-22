import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, School } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppData, useRefresh } from "@/lib/app-data";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Welcome — Jukora" }] }),
  component: Onboarding,
});

function Onboarding() {
  const { data } = useAppData();
  const { t, lang } = useT();
  const refresh = useRefresh();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [type, setType] = useState<"tutor" | "centre" | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data?.profile?.full_name) setName(data.profile.full_name); }, [data?.profile?.full_name]);

  async function go() {
    if (!name.trim()) { toast.error(t.enterYourName); return; }
    if (!type) { toast.error(t.chooseOption); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: name.trim(), user_type: type }).eq("id", data!.userId);
    setBusy(false);
    if (error) { toast.error(t.couldNotSave); return; }
    // Message parents in the same language the tutor chose for the app (ignored if not supported yet).
    if (lang !== "en") await supabase.from("profiles").update({ message_language: lang }).eq("id", data!.userId);
    await refresh();
    // Profile first: the public page is what brings students. Fee tracking comes next.
    navigate({ to: "/profile" });
  }

  const opt = (t: "tutor" | "centre", Icon: typeof School, title: string, sub: string) => (
    <button
      onClick={() => setType(t)}
      className={`flex w-full items-center gap-4 rounded-2xl border-2 bg-card p-4 text-left transition ${type === t ? "border-primary bg-primary-soft" : "border-border"}`}
    >
      <Icon className="size-8 shrink-0 text-primary" />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{sub}</p>
      </div>
    </button>
  );

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 py-10">
      <LanguageSwitcher className="self-start" />
      <div>
        <h1 className="text-2xl font-bold">{t.welcome}</h1>
        <p className="text-muted-foreground">{t.twoQuestions}</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="n">{t.yourName}</Label>
        <Input id="n" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePh} className="h-12" />
        <p className="text-sm text-muted-foreground">{t.nameNote}</p>
      </div>
      <div className="space-y-3">
        {opt("tutor", GraduationCap, t.iAmTutor, t.iAmTutorSub)}
        {opt("centre", School, t.iRunCentre, t.iRunCentreSub)}
      </div>
      <ol className="space-y-2 rounded-2xl border bg-card p-4 text-sm">
        {t.onbSteps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <Button size="lg" disabled={busy || !data} onClick={go}>{t.continue}</Button>
    </main>
  );
}
