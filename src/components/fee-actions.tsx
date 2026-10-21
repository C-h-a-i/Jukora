import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { allocatePayment, arrearsBefore, monthLabel, shiftMonth, todayISO, type MonthRow, type PayMode, type Student } from "@/lib/fees";
import { feePayLink, receiptText, reminderText, rupees, waLink } from "@/lib/format";
import { useAppData, useRefresh, useWriteGuard } from "@/lib/app-data";
import { langFor } from "@/lib/lang";

export function MonthSwitcher({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border bg-card px-2 py-1.5">
      <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => onChange(shiftMonth(month, -1))}>
        <ChevronLeft />
      </Button>
      <span className="font-display font-semibold">{monthLabel(month)}</span>
      <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => onChange(shiftMonth(month, 1))}>
        <ChevronRight />
      </Button>
    </div>
  );
}

/** Opens WhatsApp with the reminder and logs it. */
export function useSendReminder() {
  const { data } = useAppData();
  const refresh = useRefresh();
  const guard = useWriteGuard();
  return (row: MonthRow, month: string) =>
    guard(() => {
      const total = row.pending + row.arrears;
      const lang = langFor(row.student.message_language, data?.profile?.message_language);
      const payLink =
        data?.profile?.upi_id && total > 0
          ? feePayLink(window.location.origin, data.userId, total, `${row.student.name} fee ${monthLabel(month)}`, lang)
          : null;
      const text = reminderText({
        parent: row.student.parent_name || "Parent",
        student: row.student.name,
        amount: row.pending,
        arrears: row.arrears,
        month,
        tutor: data?.profile?.full_name || "Your tutor",
        payLink,
        lang,
      });
      window.open(waLink(row.student.parent_phone, text), "_blank");
      supabase
        .from("reminders")
        .insert({ student_id: row.student.id, month })
        .then(({ error }) => {
          if (error) toast.error("Could not save reminder");
          refresh();
        });
    });
}

export function ReminderButton({ row, month, compact }: { row: MonthRow; month: string; compact?: boolean }) {
  const send = useSendReminder();
  return (
    <Button variant="whatsapp" size={compact ? "sm" : "default"} onClick={() => send(row, month)}>
      <MessageCircle /> {compact ? "Remind" : "Send reminder"}
    </Button>
  );
}

export function PaymentSheet({
  student,
  month,
  pending,
  open,
  onOpenChange,
}: {
  student: Student | null;
  month: string;
  pending: number;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { data } = useAppData();
  const refresh = useRefresh();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [mode, setMode] = useState<PayMode>("upi");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<null | { amount: number; date: string; mode: PayMode; balance: number; months: string[] }>(null);
  const older = student && data ? arrearsBefore(student, data.payments, month).arrears : 0;
  const totalDue = pending + older;

  // Start fresh every time the sheet opens (it's opened by the parent, not by Radix).
  useEffect(() => {
    if (!open) return;
    setAmount(String(totalDue || student?.monthly_fee || ""));
    setDate(todayISO());
    setMode("upi");
    setDone(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student?.id, month]);

  const reset = (o: boolean) => onOpenChange(o);

  async function save() {
    if (!student) return;
    const amt = Math.round(Number(amount));
    if (!amt || amt <= 0) { toast.error("Enter an amount"); return; }
    // Clear older unpaid months first, then this month.
    const parts = allocatePayment(student, data?.payments ?? [], month, amt);
    setSaving(true);
    const { error } = await supabase
      .from("payments")
      .insert(parts.map((p) => ({ student_id: student.id, month: p.month, amount: p.amount, paid_on: date, mode })));
    setSaving(false);
    if (error) { toast.error("Could not save. Your plan may have ended."); return; }
    toast.success(`${rupees(amt)} marked as paid`);
    setDone({ amount: amt, date, mode, balance: Math.max(0, totalDue - amt), months: parts.map((p) => p.month) });
    refresh();
  }

  return (
    <Sheet open={open} onOpenChange={reset}>
      <SheetContent side="bottom" className="mx-auto max-w-xl rounded-t-3xl">
        <SheetHeader>
          <SheetTitle>{done ? "Payment saved" : `Mark paid — ${student?.name ?? ""}`}</SheetTitle>
        </SheetHeader>
        {student && !done && (
          <div className="space-y-4 px-4 pb-6">
            <p className="text-sm text-muted-foreground">
              {monthLabel(month)} · Pending {rupees(pending)}
              {older > 0 && ` + ${rupees(older)} from earlier months = ${rupees(totalDue)}`}
            </p>
            {older > 0 && (
              <p className="text-xs text-muted-foreground">Payments clear the oldest unpaid month first.</p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="amt">Amount (₹)</Label>
              <Input id="amt" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} className="h-12 text-lg" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pdate">Date</Label>
              <Input id="pdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-12" />
            </div>
            <div className="space-y-1.5">
              <Label>Payment mode</Label>
              <div className="grid grid-cols-3 gap-2">
                {(["cash", "upi", "other"] as PayMode[]).map((m) => (
                  <Button key={m} type="button" variant={mode === m ? "default" : "outline"} onClick={() => setMode(m)}>
                    {m === "upi" ? "UPI" : m === "cash" ? "Cash" : "Other"}
                  </Button>
                ))}
              </div>
            </div>
            <Button size="lg" className="w-full" disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save payment"}
            </Button>
          </div>
        )}
        {student && done && (
          <div className="space-y-3 px-4 pb-6">
            <p className="text-sm text-muted-foreground">Send a receipt to {student.parent_name || "the parent"} on WhatsApp?</p>
            <Button
              size="lg"
              variant="whatsapp"
              className="w-full"
              onClick={() =>
                window.open(
                  waLink(
                    student.parent_phone,
                    receiptText({
                      student: student.name,
                      month,
                      ...done,
                      tutor: data?.profile?.full_name || "Your tutor",
                      lang: langFor(student.message_language, data?.profile?.message_language),
                    }),
                  ),
                  "_blank",
                )
              }
            >
              <MessageCircle /> Send receipt
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function StatusPill({ status }: { status: "paid" | "partial" | "unpaid" }) {
  const cls =
    status === "paid" ? "bg-success-soft text-success" : status === "partial" ? "bg-warning-soft text-warning-foreground" : "bg-secondary text-muted-foreground";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{status === "paid" ? "Paid" : status === "partial" ? "Partial" : "Unpaid"}</span>;
}

export function overdueText(days: number) {
  if (days > 0) return `${days} day${days === 1 ? "" : "s"} overdue`;
  if (days === 0) return "Due today";
  return `Due in ${-days} day${days === -1 ? "" : "s"}`;
}
