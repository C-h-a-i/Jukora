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

const EXAMPLE = `Riya Sharma, Mrs Sharma, 98765 43210, 1500
Arjun Rao, Mr Rao, 91234 56789, 2000
Kiran 99887 76655 ₹1800`;

/** Add many students at once from a pasted list or a CSV file. */
export function ImportStudents({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data, usesBatches } = useAppData();
  const refresh = useRefresh();
  const [text, setText] = useState("");
  const [defaultFee, setDefaultFee] = useState("");
  const [dueDay, setDueDay] = useState("5");
  const [batchId, setBatchId] = useState("");
  const [joining, setJoining] = useState(todayISO());
  const [saving, setSaving] = useState(false);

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
      toast.error("For Excel files: select your rows in Excel, copy, and paste them here. Or save the file as CSV.");
      return;
    }
    setText(await f.text());
  }

  async function importAll() {
    const due = Number(dueDay);
    if (!(due >= 1 && due <= 28)) { toast.error("Due day must be between 1 and 28"); return; }
    if (ready.length === 0) return;
    setSaving(true);
    const records = ready.map((r) => ({
      name: r.name,
      parent_name: r.parent,
      parent_phone: r.phone,
      subjects: r.subjects,
      monthly_fee: r.fee!,
      due_day: due,
      joining_date: joining,
      batch_id: batchId || null,
    }));
    for (let i = 0; i < records.length; i += 100) {
      const { error } = await supabase.from("students").insert(records.slice(i, i + 100));
      if (error) {
        setSaving(false);
        toast.error(i === 0 ? "Could not add students. Your plan may have ended." : `Added ${i} students, then something went wrong. Please try the rest again.`);
        refresh();
        return;
      }
    }
    setSaving(false);
    toast.success(`${records.length} student${records.length === 1 ? "" : "s"} added`);
    setText("");
    refresh();
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[94vh] max-w-xl overflow-y-auto rounded-t-3xl">
        <SheetHeader>
          <SheetTitle>Add many students</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <p className="text-sm text-muted-foreground">
            Paste your list below, one student per line: name, parent name, WhatsApp number and monthly fee. From
            Excel or Google Sheets, just select the rows, copy, and paste here.
          </p>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLE}
            rows={7}
            className="font-mono text-sm"
            aria-label="Student list"
          />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <label className="cursor-pointer">
                <FileUp /> Upload CSV file
                <input type="file" accept=".csv,.txt,text/csv,text/plain,.xls,.xlsx" className="sr-only" onChange={readFile} />
              </label>
            </Button>
            {!text && (
              <Button variant="ghost" size="sm" onClick={() => setText(EXAMPLE)}>
                <Copy /> Try the example
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="imp-fee">Fee if not in the list (₹)</Label>
              <Input id="imp-fee" inputMode="numeric" value={defaultFee} placeholder="e.g. 1500" onChange={(e) => setDefaultFee(e.target.value.replace(/\D/g, ""))} className="h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imp-due">Due day of month</Label>
              <Input id="imp-due" inputMode="numeric" value={dueDay} onChange={(e) => setDueDay(e.target.value.replace(/\D/g, ""))} className="h-11" />
            </div>
            {usesBatches && (
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="imp-batch">Batch for all of them (optional)</Label>
                <select id="imp-batch" value={batchId} onChange={(e) => setBatchId(e.target.value)} className="h-11 w-full rounded-md border bg-card px-3">
                  <option value="">No batch</option>
                  {data?.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="imp-join">Joining date</Label>
              <Input id="imp-join" type="date" value={joining} onChange={(e) => setJoining(e.target.value)} className="h-11" />
            </div>
          </div>

          {rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">
                {ready.length} ready to add
                {broken.length > 0 && ` · ${broken.length} need fixing`}
                {dupes.length > 0 && ` · ${dupes.length} already added`}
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
                        {r.name || <span className="text-muted-foreground">Line {r.line}</span>}
                        {r.parent && <span className="font-normal text-muted-foreground"> · {r.parent}</span>}
                      </p>
                      <p className={`text-sm ${r.error ? "text-destructive" : "text-muted-foreground"}`}>
                        {r.error ?? (r.duplicate ? "Already in FeeBook, will be skipped" : `+91 ${r.phone} · ${rupees(r.fee ?? 0)}/month`)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              {broken.length > 0 && (
                <p className="text-sm text-muted-foreground">Fix those lines above, or leave them: only the ready ones are added.</p>
              )}
            </div>
          )}

          <Button size="lg" className="w-full" disabled={saving || ready.length === 0} onClick={importAll}>
            {saving ? "Adding…" : ready.length ? `Add ${ready.length} student${ready.length === 1 ? "" : "s"}` : "Add students"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
