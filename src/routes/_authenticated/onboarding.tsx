import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, School } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppData, useRefresh } from "@/lib/app-data";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Welcome — FeeBook" }] }),
  component: Onboarding,
});

function Onboarding() {
  const { data } = useAppData();
  const refresh = useRefresh();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [type, setType] = useState<"tutor" | "centre" | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (data?.profile?.full_name) setName(data.profile.full_name); }, [data?.profile?.full_name]);

  async function go() {
    if (!name.trim()) { toast.error("Please enter your name"); return; }
    if (!type) { toast.error("Please choose one option"); return; }
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: name.trim(), user_type: type }).eq("id", data!.userId);
    setBusy(false);
    if (error) { toast.error("Could not save"); return; }
    await refresh();
    navigate({ to: "/home" });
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
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div>
        <h1 className="text-2xl font-bold">Welcome to FeeBook 👋</h1>
        <p className="text-muted-foreground">Two quick questions and you're ready.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="n">Your name</Label>
        <Input id="n" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Anita Ma'am" className="h-12" />
        <p className="text-xs text-muted-foreground">Parents will see this in reminders.</p>
      </div>
      <div className="space-y-3">
        {opt("tutor", GraduationCap, "I'm an independent tutor", "I teach a few students, each with their own fee.")}
        {opt("centre", School, "I run a tuition centre", "I have batches of students.")}
      </div>
      <Button size="lg" disabled={busy || !data} onClick={go}>Continue</Button>
    </div>
  );
}
