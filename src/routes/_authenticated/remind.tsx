import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MessageCircle } from "lucide-react";
import { AppShell, Card } from "@/components/AppShell";
import { MonthSwitcher, overdueText, useSendReminder } from "@/components/fee-actions";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAppData } from "@/lib/app-data";
import { buildMonthRows, monthKey, unpaidSorted } from "@/lib/fees";
import { fmtDateTime, rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/remind")({
  head: () => ({ meta: [{ title: "Remind all pending — FeeBook" }] }),
  component: RemindPage,
});

function RemindPage() {
  const { data } = useAppData();
  const { t, locale } = useT();
  const [month, setMonth] = useState(monthKey(new Date()));
  const [i, setI] = useState(0);
  const send = useSendReminder();

  // Freeze the list for this session so it doesn't reshuffle after each send
  const list = useMemo(
    () => (data ? unpaidSorted(buildMonthRows(data.students, data.payments, data.reminders, month, new Date())) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data?.students, data?.payments, month],
  );
  const row = list[i];
  const lastRem = row && data?.reminders.find((r) => r.student_id === row.student.id && r.month === month);

  return (
    <AppShell title={t.remindAllTitle}>
      <div className="space-y-4">
        <MonthSwitcher month={month} onChange={(m) => { setMonth(m); setI(0); }} />
        {list.length === 0 ? (
          <Card className="text-center text-muted-foreground">{t.noPending}</Card>
        ) : !row ? (
          <Card className="space-y-3 text-center">
            <p className="font-display text-lg font-bold">{t.allDone}</p>
            <p className="text-muted-foreground">{t.wentThrough(list.length)}</p>
            <Button asChild><Link to="/fees">{t.backHome}</Link></Button>
          </Card>
        ) : (
          <>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t.ofN(i + 1, list.length)}</p>
              <Progress value={((i + 1) / list.length) * 100} aria-label={t.ofN(i + 1, list.length)} />
            </div>
            <Card className="space-y-4 py-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold">{row.student.name}</p>
                <p className="text-muted-foreground">{t.parentLabel(row.student.parent_name || "—")}</p>
              </div>
              <p className="font-display text-3xl font-bold text-primary">{rupees(row.pending + row.arrears)}</p>
              {row.arrears > 0 && (
                <p className="text-sm text-muted-foreground">
                  {t.breakdown(rupees(row.pending), rupees(row.arrears), row.arrearsMonths.length)}
                </p>
              )}
              <p className="text-sm text-warning-foreground">{overdueText(row.overdueDays, t)}</p>
              {lastRem && <p className="text-sm text-muted-foreground">{t.lastReminder(fmtDateTime(lastRem.sent_at, locale))}</p>}
              <Button size="lg" variant="whatsapp" className="w-full" onClick={() => { send(row, month); setI(i + 1); }}>
                <MessageCircle /> {t.sendNext}
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setI(i + 1)}>{t.skip}</Button>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
