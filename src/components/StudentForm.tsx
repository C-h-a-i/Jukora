import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { feeChangeRows, monthKey, monthLabel, shiftMonth, todayISO, type Student } from "@/lib/fees";
import { cleanPhone, isValidPhone } from "@/lib/format";
import { LANGS } from "@/lib/lang";
import { useAppData, useRefresh } from "@/lib/app-data";

export function StudentForm({ open, onOpenChange, student }: { open: boolean; onOpenChange: (o: boolean) => void; student?: Student | null }) {
  const { data, usesBatches } = useAppData();
  const refresh = useRefresh();
  const [f, setF] = useState(() => init(student));
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const thisMonth = monthKey(new Date());
  // When an existing student's fee changes: "this" month, "next" month, or "always" (fixing a mistake).
  const [feeFrom, setFeeFrom] = useState<"this" | "next" | "always">("this");

  // Start fresh every time the form opens (it's opened by the parent, not by Radix).
  useEffect(() => {
    if (!open) return;
    setF(init(student));
    setFeeFrom("this");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student?.id]);

  function init(s?: Student | null) {
    return {
      name: s?.name ?? "",
      parent_name: s?.parent_name ?? "",
      parent_phone: s?.parent_phone ?? "",
      subjects: s?.subjects.join(", ") ?? "",
      batch_id: s?.batch_id ?? "",
      monthly_fee: s ? String(s.monthly_fee) : "",
      due_day: s ? String(s.due_day) : "5",
      joining_date: s?.joining_date ?? todayISO(),
      message_language: s?.message_language ?? "",
    };
  }
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function save(e: FormEvent, addAnother = false) {
    e.preventDefault();
    const phone = cleanPhone(f.parent_phone);
    if (!f.name.trim()) { toast.error("Enter student name"); return; }
    if (!isValidPhone(phone)) { toast.error("Enter a 10-digit WhatsApp number"); return; }
    const fee = Number(f.monthly_fee);
    if (!(fee >= 0) || f.monthly_fee === "") { toast.error("Enter monthly fee"); return; }
    const due = Number(f.due_day);
    if (!(due >= 1 && due <= 28)) { toast.error("Due day must be between 1 and 28"); return; }
    const row = {
      name: f.name.trim(),
      parent_name: f.parent_name.trim(),
      parent_phone: phone,
      subjects: f.subjects.split(",").map((s) => s.trim()).filter(Boolean),
      batch_id: f.batch_id || null,
      monthly_fee: Math.round(fee),
      due_day: due,
      joining_date: f.joining_date,
      // Only send the language when one is chosen (or cleared on an existing student).
      ...(f.message_language || student?.message_language ? { message_language: f.message_language || null } : {}),
    };
    setSaving(true);
    // Fee changed: record when it applies, so past months keep the old fee.
    if (student && row.monthly_fee !== student.monthly_fee) {
      const h =
        feeFrom === "always"
          ? await supabase.from("fee_changes").delete().eq("student_id", student.id)
          : await supabase.from("fee_changes").upsert(
              feeChangeRows(student, student.monthly_fee, row.monthly_fee, feeFrom === "next" ? shiftMonth(thisMonth, 1) : thisMonth).map(
                (c) => ({ ...c, student_id: student.id }),
              ),
              { onConflict: "student_id,from_month" },
            );
      if (h.error) { setSaving(false); toast.error("Could not save the fee change. Please try again."); return; }
    }
    const { error } = student
      ? await supabase.from("students").update(row).eq("id", student.id)
      : await supabase.from("students").insert(row);
    setSaving(false);
    if (error) { toast.error("Could not save. Your plan may have ended."); return; }
    toast.success(student ? "Student updated" : `${row.name} added`);
    refresh();
    if (addAnother) {
      // Keep fee, due day, batch, subjects and joining date: they're usually the same for the next student.
      setF({ ...f, name: "", parent_name: "", parent_phone: "" });
      nameRef.current?.focus();
      return;
    }
    onOpenChange(false);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent side="bottom" className="mx-auto max-h-[92vh] max-w-xl overflow-y-auto rounded-t-3xl">
        <SheetHeader>
          <SheetTitle>{student ? "Edit student" : "Add student"}</SheetTitle>
        </SheetHeader>
        <form onSubmit={save} className="space-y-3 px-4 pb-6">
          <Field label="Student name"><Input ref={nameRef} value={f.name} onChange={set("name")} className="h-11" /></Field>
          <Field label="Parent name"><Input value={f.parent_name} onChange={set("parent_name")} className="h-11" /></Field>
          <Field label="Parent WhatsApp number">
            <div className="flex">
              <span className="flex items-center rounded-l-md border border-r-0 bg-secondary px-3 text-sm">+91</span>
              <Input inputMode="numeric" maxLength={20} value={f.parent_phone} onChange={set("parent_phone")} className="h-11 rounded-l-none" placeholder="98765 43210" />
            </div>
          </Field>
          <Field label="Subject(s)"><Input value={f.subjects} onChange={set("subjects")} placeholder="Maths, Science" className="h-11" /></Field>
          {usesBatches && (
            <Field label="Batch (optional)">
              <select value={f.batch_id} onChange={set("batch_id")} className="h-11 w-full rounded-md border bg-card px-3">
                <option value="">No batch</option>
                {data?.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Monthly fee (₹)"><Input inputMode="numeric" value={f.monthly_fee} onChange={set("monthly_fee")} className="h-11" /></Field>
            <Field label="Due day of month"><Input inputMode="numeric" value={f.due_day} onChange={set("due_day")} className="h-11" /></Field>
          </div>
          {student && f.monthly_fee !== "" && Number(f.monthly_fee) !== student.monthly_fee && (
            <Field label="New fee applies from">
              <select
                value={feeFrom}
                onChange={(e) => setFeeFrom(e.target.value as typeof feeFrom)}
                className="h-11 w-full rounded-md border bg-card px-3"
              >
                <option value="this">{monthLabel(thisMonth)} (this month)</option>
                <option value="next">{monthLabel(shiftMonth(thisMonth, 1))} (next month)</option>
                <option value="always">Always — I typed the old fee wrong</option>
              </select>
            </Field>
          )}
          <Field label="Messages to this parent in">
            <select value={f.message_language} onChange={set("message_language")} className="h-11 w-full rounded-md border bg-card px-3">
              <option value="">
                Your default ({LANGS.find((l) => l.code === (data?.profile?.message_language ?? "en"))?.native ?? "English"})
              </option>
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native === l.label ? l.label : `${l.native} (${l.label})`}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Joining date"><Input type="date" value={f.joining_date} onChange={set("joining_date")} className="h-11" /></Field>
          <Button type="submit" size="lg" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          {!student && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={saving}
              onClick={(e) => save(e as unknown as FormEvent, true)}
            >
              Save & add another
            </Button>
          )}
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
