import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Pencil, Phone } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { StudentForm } from "@/components/StudentForm";
import { PaymentSheet, ReminderButton, StatusPill } from "@/components/fee-actions";
import { Button } from "@/components/ui/button";
import { useAppData, useRefresh, useWriteGuard } from "@/lib/app-data";
import { buildMonthRows, monthKey, monthLabel, shiftMonth, type MonthRow } from "@/lib/fees";
import { fmtDate, fmtDateTime, modeLabel, rupees } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/students/$id")({
  head: () => ({ meta: [{ title: "Student — FeeBook" }] }),
  component: StudentPage,
});

function StudentPage() {
  const { id } = Route.useParams();
  const { data } = useAppData();
  const guard = useWriteGuard();
  const refresh = useRefresh();
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState<{ row: MonthRow; month: string } | null>(null);
  const s = data?.students.find((x) => x.id === id);

  const months = useMemo(() => {
    if (!s || !data) return [];
    const out: { month: string; row: MonthRow | undefined }[] = [];
    const start = monthKey(new Date(s.joining_date + "T00:00:00"));
    let m = monthKey(new Date());
    for (let k = 0; k < 12 && m >= start; k++, m = shiftMonth(m, -1)) {
      out.push({ month: m, row: buildMonthRows([s], data.payments, data.reminders, m, new Date())[0] });
    }
    return out;
  }, [s, data]);

  async function toggleActive() {
    if (!s) return;
    const { error } = await supabase.from("students").update({ active: !s.active }).eq("id", s.id);
    if (error) { toast.error("Could not update"); return; }
    toast.success(s.active ? "Student deactivated" : "Student re-activated");
    refresh();
  }

  return (
    <AppShell
      title={s?.name ?? "Student"}
      action={
        <Button asChild variant="ghost" size="sm"><Link to="/students"><ArrowLeft /> Back</Link></Button>
      }
    >
      {!s ? (
        <Card className="text-center text-muted-foreground">Student not found.</Card>
      ) : (
        <div className="space-y-4">
          <Card className="space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Parent</p>
                <p className="font-semibold">{s.parent_name || "—"}</p>
                <a href={`tel:+91${s.parent_phone}`} className="flex items-center gap-1 text-sm text-primary"><Phone className="size-3.5" /> +91 {s.parent_phone}</a>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-bold">{rupees(s.monthly_fee)}</p>
                <p className="text-xs text-muted-foreground">per month · due {s.due_day}th</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {s.subjects.join(", ") || "No subjects"} · Joined {fmtDate(s.joining_date)}
              {data?.batches.find((b) => b.id === s.batch_id) && ` · ${data.batches.find((b) => b.id === s.batch_id)!.name}`}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button variant="outline" onClick={() => guard(() => setEditing(true))}><Pencil /> Edit</Button>
              <Button variant="outline" onClick={() => guard(toggleActive)}>{s.active ? "Deactivate" : "Re-activate"}</Button>
            </div>
          </Card>

          <h2 className="text-lg font-bold">Fee history</h2>
          {months.map(({ month, row }) => {
            const pays = data!.payments.filter((p) => p.student_id === s.id && p.month === month);
            const rems = data!.reminders.filter((r) => r.student_id === s.id && r.month === month);
            return (
              <Card key={month} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{monthLabel(month)}</p>
                  {row ? <StatusPill status={row.status} /> : <span className="text-xs text-muted-foreground">—</span>}
                </div>
                {row && <p className="text-sm text-muted-foreground">Paid {rupees(row.paid)} of {rupees(row.fee)}</p>}
                {pays.map((p) => (
                  <p key={p.id} className="text-sm">✓ {rupees(p.amount)} · {modeLabel[p.mode]} · {fmtDate(p.paid_on)}</p>
                ))}
                {rems.map((r) => (
                  <p key={r.id} className="text-xs text-muted-foreground">Reminder sent {fmtDateTime(r.sent_at)}</p>
                ))}
                {row && row.pending > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <ReminderButton row={row} month={month} compact />
                    <Button size="sm" variant="outline" onClick={() => guard(() => setPaying({ row, month }))}>Mark paid</Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
      <StudentForm open={editing} onOpenChange={setEditing} student={s ?? null} />
      <PaymentSheet
        student={paying?.row.student ?? null}
        month={paying?.month ?? monthKey(new Date())}
        pending={paying?.row.pending ?? 0}
        open={!!paying}
        onOpenChange={(o) => !o && setPaying(null)}
      />
    </AppShell>
  );
}
