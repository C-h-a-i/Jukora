import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField as Field } from "@/components/FormField";
import { canonicalArea } from "@/lib/areas";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  feeChangeRows,
  monthKey,
  monthLabel,
  shiftMonth,
  todayISO,
  type Student,
} from "@/lib/fees";
import { cleanPhone, isValidPhone } from "@/lib/format";
import { LANGS } from "@/lib/lang";
import { PlacePicker } from "@/components/PlacePicker";
import { useT } from "@/lib/i18n";
import { useAppData, useRefresh } from "@/lib/app-data";

export interface StudentPrefill {
  parent_name?: string;
  parent_phone?: string;
  subjects?: string;
  grade?: number | null;
  school?: string;
}

export function StudentForm({
  open,
  onOpenChange,
  student,
  prefill,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  student?: Student | null;
  /** New student only: start with these details (e.g. from a parent enquiry). */
  prefill?: StudentPrefill | null;
  /** Called with the new student's id after it's added. */
  onSaved?: (id: string) => void;
}) {
  const { data, usesBatches } = useAppData();
  const { t, locale } = useT();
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
    const base = init(student);
    setF(
      !student && prefill
        ? {
            ...base,
            parent_name: prefill.parent_name ?? "",
            parent_phone: prefill.parent_phone ?? "",
            subjects: prefill.subjects ?? "",
            grade: prefill.grade != null ? String(prefill.grade) : "",
            school: prefill.school ?? "",
          }
        : base,
    );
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
      consent_method: s?.consent_method ?? "",
      listing_consent: s?.listing_consent ?? false,
      school: s?.school ?? "",
      society: s?.society ?? "",
      school_id: s?.school_id ?? null,
      society_id: s?.society_id ?? null,
      grade: s?.grade != null ? String(s.grade) : "",
      board: s?.board ?? "",
    } as {
      name: string;
      parent_name: string;
      parent_phone: string;
      subjects: string;
      batch_id: string;
      monthly_fee: string;
      due_day: string;
      joining_date: string;
      message_language: string;
      consent_method: string;
      listing_consent: boolean;
      school: string;
      society: string;
      school_id: string | null;
      society_id: string | null;
      grade: string;
      board: string;
    };
  }
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function save(e: FormEvent, addAnother = false) {
    e.preventDefault();
    const phone = cleanPhone(f.parent_phone);
    if (!f.name.trim()) {
      toast.error(t.enterStudentName);
      return;
    }
    if (!isValidPhone(phone)) {
      toast.error(t.enterPhone);
      return;
    }
    const fee = Number(f.monthly_fee);
    if (!(fee >= 0) || f.monthly_fee === "") {
      toast.error(t.enterFee);
      return;
    }
    const due = Number(f.due_day);
    if (!(due >= 1 && due <= 28)) {
      toast.error(t.dueRange);
      return;
    }
    const row = {
      name: f.name.trim(),
      parent_name: f.parent_name.trim(),
      parent_phone: phone,
      subjects: f.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      batch_id: f.batch_id || null,
      monthly_fee: Math.round(fee),
      due_day: due,
      joining_date: f.joining_date,
      // Saving is the tutor's confirmation that the parent agreed (see t.consent.onSave).
      consent_method: f.consent_method || "import_attestation",
      listing_consent: student?.consent_method ? f.listing_consent : true,
      school: f.school.trim() || null,
      society: canonicalArea(f.society) || null,
      school_id: f.school_id,
      society_id: f.society_id,
      grade: f.grade === "" ? null : Number(f.grade),
      board: f.board || null,
      // Only send the language when one is chosen (or cleared on an existing student).
      ...(f.message_language || student?.message_language
        ? { message_language: f.message_language || null }
        : {}),
    };
    setSaving(true);
    // Area typed rather than picked: link it to the area list when it's one of ours (so it counts in search).
    if (row.society && !row.society_id) {
      const { data: hit } = await supabase.rpc("find_societies", { _q: row.society, _limit: 1 });
      const top = hit?.[0];
      if (top && top.name === row.society) row.society_id = top.id;
    }
    // Fee changed: record when it applies, so past months keep the old fee.
    if (student && row.monthly_fee !== student.monthly_fee) {
      const h =
        feeFrom === "always"
          ? await supabase.from("fee_changes").delete().eq("student_id", student.id)
          : await supabase.from("fee_changes").upsert(
              feeChangeRows(
                student,
                student.monthly_fee,
                row.monthly_fee,
                feeFrom === "next" ? shiftMonth(thisMonth, 1) : thisMonth,
              ).map((c) => ({ ...c, student_id: student.id })),
              { onConflict: "student_id,from_month" },
            );
      if (h.error) {
        setSaving(false);
        toast.error(t.feeChangeErr);
        return;
      }
    }
    let newId: string | null = null;
    let error: unknown = null;
    if (student) {
      ({ error } = await supabase.from("students").update(row).eq("id", student.id));
    } else {
      const ins = await supabase.from("students").insert(row).select("id").single();
      error = ins.error;
      newId = ins.data?.id ?? null;
    }
    setSaving(false);
    if (error) {
      toast.error(t.couldNotSavePlan);
      return;
    }
    if (newId) onSaved?.(newId);
    toast.success(student ? t.studentUpdated : t.studentAdded(row.name));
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92vh] max-w-xl overflow-y-auto rounded-t-3xl"
      >
        <SheetHeader>
          <SheetTitle>{student ? t.editStudent : t.addStudent}</SheetTitle>
        </SheetHeader>
        <form onSubmit={save} className="space-y-3 px-4 pb-6">
          <Field label={t.studentName}>
            <Input ref={nameRef} value={f.name} onChange={set("name")} className="h-11" />
          </Field>
          <Field label={t.parentName}>
            <Input value={f.parent_name} onChange={set("parent_name")} className="h-11" />
          </Field>
          <Field label={t.parentWa}>
            <div className="flex">
              <span className="flex items-center rounded-l-md border border-r-0 bg-secondary px-3 text-sm">
                +91
              </span>
              <Input
                inputMode="numeric"
                maxLength={20}
                value={f.parent_phone}
                onChange={set("parent_phone")}
                className="h-11 rounded-l-none"
                placeholder="98765 43210"
              />
            </div>
          </Field>
          <Field label={t.subjects}>
            <Input
              value={f.subjects}
              onChange={set("subjects")}
              placeholder={t.subjectsPh}
              className="h-11"
            />
          </Field>
          {usesBatches && (
            <Field label={t.batchOptional}>
              <select
                value={f.batch_id}
                onChange={set("batch_id")}
                className="h-11 w-full rounded-md border bg-card px-3"
              >
                <option value="">{t.noBatch}</option>
                {data?.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label={t.monthlyFee}>
              <Input
                inputMode="numeric"
                value={f.monthly_fee}
                onChange={set("monthly_fee")}
                className="h-11"
              />
            </Field>
            <Field label={t.dueDayOfMonth}>
              <Input
                inputMode="numeric"
                value={f.due_day}
                onChange={set("due_day")}
                className="h-11"
              />
            </Field>
          </div>
          {student && f.monthly_fee !== "" && Number(f.monthly_fee) !== student.monthly_fee && (
            <Field label={t.newFeeFrom}>
              <select
                value={feeFrom}
                onChange={(e) => setFeeFrom(e.target.value as typeof feeFrom)}
                className="h-11 w-full rounded-md border bg-card px-3"
              >
                <option value="this">
                  {monthLabel(thisMonth, locale)} ({t.thisMonth})
                </option>
                <option value="next">
                  {monthLabel(shiftMonth(thisMonth, 1), locale)} ({t.nextMonthLabel})
                </option>
                <option value="always">{t.feeAlways}</option>
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label={t.find.grade}>
              <select
                value={f.grade}
                onChange={set("grade")}
                className="h-11 w-full rounded-md border bg-card px-3"
              >
                <option value="">{t.find.choose}</option>
                <option value="0">{t.find.kg}</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {t.find.classN(n)}
                  </option>
                ))}
                <option value="13">{t.find.college}</option>
              </select>
            </Field>
            <Field label={t.find.board}>
              <select
                value={f.board}
                onChange={set("board")}
                className="h-11 w-full rounded-md border bg-card px-3"
              >
                <option value="">{t.find.choose}</option>
                {(["cbse", "icse", "state", "ib"] as const).map((b) => (
                  <option key={b} value={b}>
                    {t.pf.boardLabels[b]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={t.pf.school}>
            <PlacePicker
              kind="school"
              compact
              commitTyped
              placeholder={t.pf.schoolPh}
              value={f.school ? { kind: "school", id: f.school_id, name: f.school } : null}
              onChange={(v) =>
                setF((x) => ({ ...x, school: v?.name ?? "", school_id: v?.id ?? null }))
              }
            />
          </Field>
          <Field label={t.pf.studentSociety}>
            <PlacePicker
              kind="society"
              compact
              commitTyped
              value={f.society ? { kind: "society", id: f.society_id, name: f.society } : null}
              onChange={(v) =>
                setF((x) => ({ ...x, society: v?.name ?? "", society_id: v?.id ?? null }))
              }
            />
          </Field>
          <Field label={t.messagesIn}>
            <select
              value={f.message_language}
              onChange={set("message_language")}
              className="h-11 w-full rounded-md border bg-card px-3"
            >
              <option value="">
                {t.yourDefault(
                  LANGS.find((l) => l.code === (data?.profile?.message_language ?? "en"))?.native ??
                    "English",
                )}
              </option>
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native === l.label ? l.label : `${l.native} (${l.label})`}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t.joiningDate}>
            <Input
              type="date"
              value={f.joining_date}
              onChange={set("joining_date")}
              className="h-11"
            />
          </Field>
          <p className="text-sm text-muted-foreground">{t.consent.onSave}</p>
          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? t.saving : t.save}
          </Button>
          {!student && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={saving}
              onClick={(e) => save(e as unknown as FormEvent, true)}
            >
              {t.saveAddAnother}
            </Button>
          )}
        </form>
      </SheetContent>
    </Sheet>
  );
}
