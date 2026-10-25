import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, MessageCircle, Pencil, Phone, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/pending-database";
import { AppShell, Card } from "@/components/AppShell";
import { StudentForm } from "@/components/StudentForm";
import { PaymentSheet, ReminderButton, StatusPill } from "@/components/fee-actions";
import { Button } from "@/components/ui/button";
import { useAppData, useRefresh, useWriteGuard } from "@/lib/app-data";
import { langFor } from "@/lib/lang";
import { useT } from "@/lib/i18n";
import {
  buildMonthRows,
  monthKey,
  monthLabel,
  shiftMonth,
  type MonthRow,
  type Payment,
} from "@/lib/fees";
import {
  fmtDate,
  fmtDateTime,
  modeLabel,
  ordinal,
  receiptText,
  rupees,
  waLink,
} from "@/lib/format";
import { SITE_URL } from "@/lib/config";

export const Route = createFileRoute("/_authenticated/students/$id")({
  head: () => ({ meta: [{ title: "Student — Jukora" }] }),
  component: StudentPage,
});

function StudentPage() {
  const { id } = Route.useParams();
  const { data } = useAppData();
  const { t, locale } = useT();
  const guard = useWriteGuard();
  const refresh = useRefresh();
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState<{ row: MonthRow; month: string } | null>(null);
  const [askLeaving, setAskLeaving] = useState(false);
  const s = data?.students.find((x) => x.id === id);

  const months = useMemo(() => {
    if (!s || !data) return [];
    const out: { month: string; row: MonthRow | undefined }[] = [];
    const start = monthKey(new Date(s.joining_date + "T00:00:00"));
    let m = monthKey(new Date());
    for (let k = 0; k < 12 && m >= start; k++, m = shiftMonth(m, -1)) {
      out.push({
        month: m,
        row: buildMonthRows([s], data.payments, data.reminders, m, new Date())[0],
      });
    }
    return out;
  }, [s, data]);

  async function deletePayment(p: Payment) {
    if (!window.confirm(t.confirmDelete(rupees(p.amount), monthLabel(p.month, locale)))) return;
    const { error } = await supabase.from("payments").delete().eq("id", p.id);
    if (error) {
      toast.error(t.couldNotDelete);
      return;
    }
    toast.success(t.paymentDeleted);
    refresh();
  }

  function sendReceipt(p: Payment, balance: number) {
    if (!s) return;
    const text = receiptText({
      student: s.name,
      month: p.month,
      amount: p.amount,
      date: p.paid_on,
      mode: p.mode,
      tutor: data?.profile?.full_name || "Your tutor",
      balance,
      lang: langFor(s.message_language, data?.profile?.message_language),
    });
    window.open(waLink(s.parent_phone, text), "_blank");
  }

  // Deactivating asks why: students who finished don't count against the tutor's retention.
  const navigate = useNavigate();
  // Permanent delete: removes the student, their fees and reminders. Allowed even after the plan ends.
  const [asking, setAsking] = useState(false);
  const [askErr, setAskErr] = useState<string | null>(null);
  // Review invite: one private link per paying student every 6 months, sent on WhatsApp.
  async function askReview() {
    if (!s) return;
    setAsking(true);
    setAskErr(null);
    const win = window.open("", "_blank"); // open now so the browser doesn't block it after the wait
    const { data: r, error } = await supabase.rpc("create_review_invite", { _student_id: s.id });
    setAsking(false);
    const res = (r ?? {}) as { ok?: boolean; token?: string; error?: string; next_at?: string };
    if (error || !res.ok || !res.token) {
      win?.close();
      const base = t.rv.errors[res.error ?? "other"] ?? t.rv.errors["other"] ?? "";
      setAskErr(res.next_at ? `${base} ${t.rv.nextAt(fmtDate(res.next_at, locale))}` : base);
      return;
    }
    const link = `${SITE_URL}/r/${res.token}`;
    const url = waLink(
      s.parent_phone,
      t.rv.inviteMsg(s.parent_name, data?.profile?.full_name ?? "", link),
    );
    if (win) win.location.href = url;
    else window.location.href = url;
  }

  async function deleteStudent() {
    if (!s || !window.confirm(t.del.confirm(s.name))) return;
    const { error } = await supabase.from("students").delete().eq("id", s.id);
    if (error) {
      toast.error(t.del.failed);
      return;
    }
    toast.success(t.del.done);
    refresh();
    navigate({ to: "/students", replace: true });
  }

  async function setActive(active: boolean, reason: "completed" | "left" | null) {
    if (!s) return;
    setAskLeaving(false);
    const { error } = await supabase
      .from("students")
      .update({ active, left_reason: reason })
      .eq("id", s.id);
    if (error) {
      toast.error(t.couldNotUpdate);
      return;
    }
    toast.success(s.active ? t.deactivated : t.reactivated);
    refresh();
  }

  return (
    <AppShell
      title={s?.name ?? t.tabStudents}
      action={
        <Button asChild variant="ghost" size="sm">
          <Link to="/students">
            <ArrowLeft /> {t.back}
          </Link>
        </Button>
      }
    >
      {!s ? (
        <Card className="text-center text-muted-foreground">{t.studentNotFound}</Card>
      ) : (
        <div className="space-y-4">
          <Card className="space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t.parent}</p>
                <p className="font-semibold">{s.parent_name || "—"}</p>
                <a
                  href={`tel:+91${s.parent_phone}`}
                  className="flex items-center gap-1 text-sm text-primary"
                >
                  <Phone className="size-3.5" /> +91 {s.parent_phone}
                </a>
              </div>
              <div className="text-right">
                <p className="font-display text-xl font-bold">{rupees(s.monthly_fee)}</p>
                <p className="text-sm text-muted-foreground">{t.perMonthDue(s.due_day)}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {s.subjects.join(", ") || t.noSubjects} · {t.joined(fmtDate(s.joining_date, locale))}
              {data?.batches.find((b) => b.id === s.batch_id) &&
                ` · ${data.batches.find((b) => b.id === s.batch_id)!.name}`}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button variant="outline" onClick={() => guard(() => setEditing(true))}>
                <Pencil /> {t.edit}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  guard(() => (s.active ? setAskLeaving(true) : setActive(true, null)))
                }
              >
                {s.active ? t.deactivate : t.reactivate}
              </Button>
            </div>
            {askLeaving && (
              <div className="space-y-2 rounded-xl border-2 border-primary/30 bg-primary-soft p-3">
                <p className="font-semibold">{t.pf.retention.leavingTitle(s.name)}</p>
                <p className="text-sm text-muted-foreground">{t.pf.retention.leavingHelp}</p>
                <Button
                  variant="outline"
                  className="h-auto w-full justify-start whitespace-normal py-2 text-left"
                  onClick={() => setActive(false, "completed")}
                >
                  {t.pf.retention.completed}
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setActive(false, "left")}
                >
                  {t.pf.retention.left}
                </Button>
                <Button variant="ghost" className="w-full" onClick={() => setAskLeaving(false)}>
                  {t.pf.retention.cancel}
                </Button>
              </div>
            )}
            <div className="space-y-2 rounded-xl border p-3">
              <p className="font-semibold">{t.rv.askTitle}</p>
              <p className="text-sm text-muted-foreground">{t.rv.askHelp}</p>
              {askErr && (
                <p className="text-sm font-medium text-warning-foreground" role="alert">
                  {askErr}
                </p>
              )}
              <Button
                variant="outline"
                className="h-11 w-full"
                disabled={asking}
                onClick={askReview}
              >
                <Star /> {t.rv.ask}
              </Button>
            </div>
            <Button variant="ghost" className="w-full text-destructive" onClick={deleteStudent}>
              <Trash2 /> {t.del.action}
            </Button>
          </Card>

          <h2 className="text-lg font-bold">{t.feeHistory}</h2>
          {months.map(({ month, row }) => {
            const pays = data!.payments.filter((p) => p.student_id === s.id && p.month === month);
            const rems = data!.reminders.filter((r) => r.student_id === s.id && r.month === month);
            return (
              <Card key={month} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{monthLabel(month, locale)}</p>
                  {row ? (
                    <StatusPill status={row.status} />
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </div>
                {row && (
                  <p className="text-sm text-muted-foreground">
                    {t.paidOf(rupees(row.paid), rupees(row.fee))}
                  </p>
                )}
                {pays.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <p className="text-sm">
                      ✓ {rupees(p.amount)} · {modeLabel[p.mode]} · {fmtDate(p.paid_on)}
                    </p>
                    <div className="flex shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t.sendReceiptAria}
                        onClick={() => sendReceipt(p, row?.pending ?? 0)}
                      >
                        <MessageCircle />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t.deletePaymentAria}
                        onClick={() => guard(() => deletePayment(p))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                ))}
                {rems.map((r) => (
                  <p key={r.id} className="text-sm text-muted-foreground">
                    {t.reminderSent(fmtDateTime(r.sent_at, locale))}
                  </p>
                ))}
                {row && row.pending > 0 && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <ReminderButton row={row} month={month} compact />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => guard(() => setPaying({ row, month }))}
                    >
                      {t.markPaid}
                    </Button>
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
