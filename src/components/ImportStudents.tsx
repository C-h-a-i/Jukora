import { useMemo, useState, type ChangeEvent } from "react";
import { AlertCircle, CheckCircle2, Copy, FileUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useAppData, useRefresh } from "@/lib/app-data";
import { todayISO } from "@/lib/fees";
import { rupees } from "@/lib/format";
import { parseStudentList } from "@/lib/import";
import { useT } from "@/lib/i18n";

const EXAMPLE = `Riya Sharma, Mrs Sharma, 98765 43210, 1500
Arjun Rao, Mr Rao, 91234 56789, 2000
Kiran 99887 76655 ₹1800`;

/** Add many students at once from a pasted list or a CSV file. */
export function ImportStudents({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data, usesBatches } = useAppData();
  const { t } = useT();
  const refresh = useRefresh();
  const [text, setText] = useState("");
  const [defaultFee, setDefaultFee] = useState("");
  const [dueDay, setDueDay] = useState("5");
  const [batchId, setBatchId] = useState("");
  const [joining, setJoining] = useState(todayISO());
  const [saving, setSaving] = useState(false);
  const [attested, setAttested] = useState(false);
  const [listing, setListing] = useState(false);

  const rows = useMemo(
    () =>
      parseStudentList(text, {
        defaultFee: defaultFee ? Math.round(Number(defaultFee)) || null : null,
        existing: data?.students ?? [],
      }),
    [text, defaultFee, data?.students],
  );
  const ready = rows.filter((r) => !r.error && !r.duplicate);
  const broken = rows.filter((r) => r.error);
  const dupes = rows.filter((r) => r.duplicate);

  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) {
      toast.error(t.excelHint);
      return;
    }
    setText(await f.text());
  }

  async function importAll() {
    const due = Number(dueDay);
    if (!(due >= 1 && due <= 28)) { toast.error(t.dueRange); return; }
    if (ready.length === 0) return;
    setSaving(true);
    if (!attested) { toast.error(t.consent.importAttestRequired); return; }
    const records = ready.map((r) => ({
      name: r.name,
      parent_name: r.parent,
      parent_phone: r.phone,
      subjects: r.subjects,
      monthly_fee: r.fee!,
      due_day: due,
      joining_date: joining,
      batch_id: batchId || null,
      consent_method: "import_attestation",
      listing_consent: listing,
    }));
    for (let i = 0; i < records.length; i += 100) {
      const { error } = await supabase.from("students").insert(records.slice(i, i + 100));
      if (error) {
        setSaving(false);
        toast.error(i === 0 ? t.couldNotAdd : t.partialFail(i));
        refresh();
        return;
      }
    }
    setSaving(false);
    toast.success(t.addedN(records.length));
    setText("");
    refresh();
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[94vh] max-w-xl overflow-y-auto rounded-t-3xl">
        <SheetHeader>
          <SheetTitle>{t.importTitle}</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <p className="text-sm text-muted-foreground">{t.importIntro}</p>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLE}
            rows={7}
            className="font-mono text-sm"
            aria-label={t.studentList}
          />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <label className="cursor-pointer">
                <FileUp /> {t.uploadCsv}
                <input type="file" accept=".csv,.txt,text/csv,text/plain,.xls,.xlsx" className="sr-only" onChange={readFile} />
              </label>
            </Button>
            {!text && (
              <Button variant="ghost" size="sm" onClick={() => setText(EXAMPLE)}>
                <Copy /> {t.tryExample}
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="imp-fee">{t.feeIfMissing}</Label>
              <Input id="imp-fee" inputMode="numeric" value={defaultFee} placeholder={t.feeIfMissingPh} onChange={(e) => setDefaultFee(e.target.value.replace(/\D/g, ""))} className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imp-due">{t.dueDayOfMonth}</Label>
              <Input id="imp-due" inputMode="numeric" value={dueDay} onChange={(e) => setDueDay(e.target.value.replace(/\D/g, ""))} className="h-11" />
            </div>
            {usesBatches && (
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="imp-batch">{t.batchForAll}</Label>
                <select id="imp-batch" value={batchId} onChange={(e) => setBatchId(e.target.value)} className="h-11 w-full rounded-md border bg-card px-3">
                  <option value="">{t.noBatch}</option>
                  {data?.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="imp-join">{t.joiningDate}</Label>
              <Input id="imp-join" type="date" value={joining} onChange={(e) => setJoining(e.target.value)} className="h-11" />
            </div>
          </div>

          {rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">
                {t.readyToAdd(ready.length)}
                {broken.length > 0 && t.needFixing(broken.length)}
                {dupes.length > 0 && t.alreadyAddedCount(dupes.length)}
              </p>
              <div className="max-h-72 divide-y overflow-y-auto rounded-xl border bg-card">
                {rows.map((r) => (
                  <div key={r.line} className="flex items-start gap-2 px-3 py-2 text-sm">
                    {r.error ? (
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                    ) : (
                      <CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${r.duplicate ? "text-muted-foreground" : "text-success"}`} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {r.name || <span className="text-muted-foreground">{t.lineN(r.line)}</span>}
                        {r.parent && <span className="font-normal text-muted-foreground"> · {r.parent}</span>}
                      </p>
                      <p className={`text-sm ${r.error ? "text-destructive" : "text-muted-foreground"}`}>
                        {r.error
                          ? (t.importErrors[r.error] ?? r.error)
                          : r.duplicate
                            ? t.alreadyInFeeBook
                            : `+91 ${r.phone} · ${rupees(r.fee ?? 0)}${t.perMonth}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {broken.length > 0 && (
                <p className="text-sm text-muted-foreground">{t.fixHint}</p>
              )}
            </div>
          )}

          <div className="space-y-2 rounded-xl border bg-secondary/40 p-3 text-sm">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--primary)]" checked={attested} onChange={(e) => setAttested(e.target.checked)} />
              <span className="font-medium">{t.consent.importAttest}</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--primary)]" checked={listing} onChange={(e) => setListing(e.target.checked)} />
              <span>{t.consent.importListing}</span>
            </label>
          </div>
          <Button size="lg" className="w-full" disabled={saving || ready.length === 0 || !attested} onClick={importAll}>
            {saving ? t.adding : ready.length ? t.addNStudents(ready.length) : t.addStudents}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
