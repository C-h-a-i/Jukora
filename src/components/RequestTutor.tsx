import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/lib/pending-database";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cleanPhone, isValidPhone } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { budgetRange, type MatchQuery } from "@/lib/match";

/** "Request a tutor": when there aren't enough matches, the parent leaves a request matching tutors can see. */
export function RequestTutor({ q }: { q: MatchQuery }) {
  const { t } = useT();
  const L = t.lead;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<null | "new" | "dupe">(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ph = cleanPhone(phone);
    if (name.trim().length < 2) return setErr(L.errors["name"] ?? null);
    if (!isValidPhone(ph)) return setErr(L.errors["phone"] ?? null);
    if (!consent) return setErr(L.errors["consent"] ?? null);
    setBusy(true);
    setErr(null);
    const { data, error } = await supabase.rpc("request_tutor", {
      _name: name.trim(),
      _phone: ph,
      _consent: consent,
      _school: q.school ?? null,
      _society: q.society ?? null,
      _place: q.place ?? null,
      _grade: q.grade ?? null,
      _subject: q.subject ?? null,
      _level: q.level ?? null,
      _budget_max: budgetRange(q.budget)[1],
      _mode: q.mode ?? null,
      _note: note.trim(),
    });
    setBusy(false);
    const r = (data ?? {}) as { ok?: boolean; error?: string; duplicate?: boolean };
    if (error || !r.ok) return setErr(L.errors[r.error ?? "other"] ?? L.errors["other"] ?? null);
    setDone(r.duplicate ? "dupe" : "new");
  }

  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border bg-success-soft p-5" role="status">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
        <p className="font-medium">{done === "dupe" ? L.dupe : L.done}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border-2 border-ink bg-card p-5 shadow-sticker" aria-labelledby="req-title" noValidate>
      <div>
        <h2 id="req-title" className="text-xl font-bold">
          {L.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{L.help}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="req-name">{L.name}</Label>
          <Input id="req-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="req-phone">{L.phone}</Label>
          <Input id="req-phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={20} autoComplete="tel" placeholder="98765 43210" className="h-11" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="req-note">{L.note}</Label>
        <Textarea id="req-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder={L.notePh} rows={2} />
      </div>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5 size-5" />
        <span>{L.consent}</span>
      </label>
      {err && (
        <p className="text-sm font-medium text-destructive" role="alert">
          {err}
        </p>
      )}
      <Button type="submit" className="h-11 w-full sm:w-auto" disabled={busy}>
        {busy ? L.sending : L.submit}
      </Button>
    </form>
  );
}
