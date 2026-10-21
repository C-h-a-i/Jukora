import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cleanPhone, isValidPhone, waLink } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { LEVELS, MODES } from "@/lib/match";

const GRADES = Array.from({ length: 14 }, (_, i) => i); // 0 = KG … 13 = college
const selectCls = "h-11 w-full rounded-md border bg-background px-3 text-base";

/**
 * Structured enquiry on a tutor's page. Saves the enquiry for the tutor's inbox, then opens WhatsApp
 * with the same details. If saving fails, WhatsApp still opens: the parent is never blocked.
 */
export function EnquiryForm({
  open,
  onOpenChange,
  slug,
  tutor,
  phone,
  subjects,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  slug: string;
  tutor: string;
  phone: string;
  subjects: string[];
}) {
  const { t } = useT();
  const E = t.enq;
  const [f, setF] = useState({ name: "", phone: "", grade: "", subject: subjects[0] ?? "", level: "", place: "", mode: "", time: "", note: "" });
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    setErr(null);
  };

  const gradeLabel = (g: number) => (g === 0 ? t.find.kg : g === 13 ? t.find.college : t.find.classN(g));

  function message() {
    const parts = [
      f.grade !== "" ? E.msgClass(gradeLabel(Number(f.grade))) : "",
      f.subject ? E.msgSubject(f.subject) : "",
      f.level ? E.msgLevel(t.find.levels[f.level]?.[0] ?? f.level) : "",
      f.place.trim() ? E.msgPlace(f.place.trim()) : "",
      f.mode ? E.msgMode(t.find.modes[f.mode] ?? f.mode) : "",
      f.time.trim() ? E.msgTime(f.time.trim()) : "",
      f.note.trim(),
    ].filter(Boolean);
    return E.msg(tutor, parts);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const ph = cleanPhone(f.phone);
    if (f.name.trim().length < 2) return setErr(E.errName);
    if (!isValidPhone(ph)) return setErr(E.errPhone);
    if (!consent) return setErr(E.errConsent);
    setErr(null);
    setBusy(true);
    try {
      await supabase.rpc("create_enquiry", {
        _slug: slug,
        _name: f.name.trim(),
        _phone: ph,
        _consent: true,
        _grade: f.grade === "" ? null : Number(f.grade),
        _subject: f.subject,
        _place: f.place.trim(),
        _level: f.level || null,
        _mode: f.mode || null,
        _preferred_time: f.time.trim(),
        _message: f.note.trim(),
      });
    } catch {
      // never block the parent from reaching the tutor
    }
    setBusy(false);
    onOpenChange(false);
    window.location.href = waLink(phone, message());
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle>{E.formTitle(tutor)}</SheetTitle>
          <SheetDescription>{E.formHelp}</SheetDescription>
        </SheetHeader>
        <form onSubmit={submit} className="mx-auto w-full max-w-xl space-y-3 px-4 pb-6" noValidate>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="enq-name" label={E.parentName}>
              <Input id="enq-name" value={f.name} onChange={set("name")} maxLength={60} autoComplete="name" className="h-11" />
            </Field>
            <Field id="enq-phone" label={E.phone}>
              <Input id="enq-phone" value={f.phone} onChange={set("phone")} inputMode="tel" maxLength={20} autoComplete="tel" placeholder="98765 43210" className="h-11" />
            </Field>
            <Field id="enq-grade" label={E.childClass}>
              <select id="enq-grade" value={f.grade} onChange={set("grade")} className={selectCls}>
                <option value="">{t.find.choose}</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {gradeLabel(g)}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="enq-subject" label={E.subject}>
              <select id="enq-subject" value={f.subject} onChange={set("subject")} className={selectCls}>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-medium">{E.level}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={f.level === l}
                  onClick={() => setF({ ...f, level: f.level === l ? "" : l })}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition ${f.level === l ? "border-primary bg-primary-soft text-primary" : "bg-card"}`}
                >
                  {t.find.levels[l]?.[0]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field id="enq-place" label={E.place}>
              <Input id="enq-place" value={f.place} onChange={set("place")} maxLength={100} className="h-11" />
            </Field>
            <Field id="enq-mode" label={E.mode}>
              <select id="enq-mode" value={f.mode} onChange={set("mode")} className={selectCls}>
                <option value="">{t.find.modes["any"]}</option>
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {t.find.modes[m]}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="enq-time" label={E.time}>
              <Input id="enq-time" value={f.time} onChange={set("time")} maxLength={60} placeholder={E.timePh} className="h-11" />
            </Field>
            <Field id="enq-note" label={E.note}>
              <Input id="enq-note" value={f.note} onChange={set("note")} maxLength={300} className="h-11" />
            </Field>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <Checkbox checked={consent} onCheckedChange={(v) => {
              setConsent(v === true);
              setErr(null);
            }} className="mt-0.5 size-5" />
            <span>{E.consent(tutor)}</span>
          </label>
          {err && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {err}
            </p>
          )}
          <Button type="submit" variant="whatsapp" size="lg" className="w-full" disabled={busy}>
            {busy ? E.sending : E.send}
          </Button>
          <a href={waLink(phone, t.pf.enquiryMsg(tutor, subjects[0] ?? ""))} target="_blank" rel="noopener noreferrer" className="block min-h-11 py-2 text-center text-sm text-muted-foreground underline">
            {E.direct}
          </a>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
