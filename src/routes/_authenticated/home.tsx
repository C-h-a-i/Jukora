import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { History, Sparkles, Send } from "lucide-react";
import { AppShell, Card } from "@/components/AppShell";
import { InstallCard } from "@/components/InstallApp";
import { MatchingLeads } from "@/components/MatchingLeads";
import { useTutorProfile } from "./profile";
import { useT } from "@/lib/i18n";
import { MonthSwitcher, PaymentSheet, ReminderButton, overdueText, StatusPill } from "@/components/fee-actions";
import { Button } from "@/components/ui/button";
import { useAppData, useWriteGuard } from "@/lib/app-data";
import { buildMonthRows, monthKey, paymentsMarkedIn, sumAfterReminders, totalArrears, unpaidSorted, type MonthRow } from "@/lib/fees";
import { fmtDateTime, rupees } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home — FeeBook" }] }),
  component: HomePage,
});

function HomePage() {
  const { data, usesBatches } = useAppData();
  const { t, locale } = useT();
  const tp = useTutorProfile();
  const [month, setMonth] = useState(monthKey(new Date()));
  const [paying, setPaying] = useState<MonthRow | null>(null);
  const guard = useWriteGuard();

  const view = useMemo(() => {
    if (!data) return null;
    const rows = buildMonthRows(data.students, data.payments, data.reminders, month, new Date());
    const expected = rows.reduce((a, r) => a + r.fee, 0);
    const collected = rows.reduce((a, r) => a + r.paid, 0);
    const unpaid = unpaidSorted(rows);
    const afterRem = sumAfterReminders(paymentsMarkedIn(data.payments, month), data.reminders);
    const groups = new Map<string, MonthRow[]>();
    for (const r of unpaid) {
      const key = usesBatches ? (data.batches.find((b) => b.id === r.student.batch_id)?.name ?? t.noBatch) : "";
      groups.set(key, [...(groups.get(key) ?? []), r]);
    }
    const older = totalArrears(data.students, data.payments, month);
    return { expected, collected, pending: Math.max(0, expected - collected), unpaid, groups, afterRem, older, total: rows.length };
  }, [data, month, usesBatches, t]);

  return (
    <AppShell title={t.hi(data?.profile?.full_name?.split(" ")[0] ?? "")}>
      {view && (
        <div className="space-y-4">
          <InstallCard />
          {(() => {
            const n = data?.students.filter((x) => !x.consent_method).length ?? 0;
            return n > 0 ? (
              <Card className="space-y-2 bg-warning-soft">
                <p className="text-sm text-warning-foreground">{t.consent.nudge(n)}</p>
                <Button asChild size="sm" variant="outline">
                  <Link to="/students" search={{ consent: "missing" }}>{t.consent.review}</Link>
                </Button>
              </Card>
            ) : null;
          })()}
          <MatchingLeads published={!!tp.data?.published} slug={tp.data?.slug ?? null} tutorName={data?.profile?.full_name ?? ""} />
          <MonthSwitcher month={month} onChange={setMonth} />
          <div className="grid grid-cols-3 gap-2">
            <Stat label={t.expected} value={view.expected} />
            <Stat label={t.collected} value={view.collected} tone="success" />
            <Stat label={t.pending} value={view.pending} tone="warning" />
          </div>

          {view.older.amount > 0 && (
            <Card className="flex items-center gap-3 bg-warning-soft">
              <History className="size-5 shrink-0 text-warning-foreground" />
              <p className="text-sm">
                {t.olderDues(rupees(view.older.amount), view.older.students)}
              </p>
            </Card>
          )}

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-lg font-bold">{t.unpaidCount(view.unpaid.length)}</h2>
            {view.unpaid.length > 0 && (
              <Button asChild variant="outline" size="sm">
                <Link to="/remind"><Send /> {t.remindAll}</Link>
              </Button>
            )}
          </div>

          {data!.students.length === 0 ? (
            <Card className="text-center">
              <p className="mb-3 text-muted-foreground">{t.addFirst}</p>
              <Button asChild><Link to="/students">{t.addStudent}</Link></Button>
            </Card>
          ) : view.unpaid.length === 0 ? (
            <Card className="text-center text-muted-foreground">{t.allCollected}</Card>
          ) : (
            [...view.groups.entries()].map(([g, rows]) => (
              <div key={g} className="space-y-2">
                {g && <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{g}</p>}
                {rows.map((r) => (
                  <Card key={r.student.id} className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link to="/students/$id" params={{ id: r.student.id }} className="min-w-0">
                        <p className="truncate font-semibold">{r.student.name}</p>
                        <p className={`text-sm ${r.overdueDays > 0 ? "font-semibold text-warning-foreground" : "text-muted-foreground"}`}>
                          {overdueText(r.overdueDays, t)}
                          {r.lastReminder && t.reminded(fmtDateTime(r.lastReminder.sent_at, locale))}
                        </p>
                      </Link>
                      <div className="text-right">
                        <p className="font-display font-bold">{rupees(r.pending)}</p>
                        <StatusPill status={r.status} />
                        {r.arrears > 0 && (
                          <p className="mt-1 text-sm font-semibold text-warning-foreground">{t.olderShort(rupees(r.arrears))}</p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <ReminderButton row={r} month={month} compact />
                      <Button size="sm" variant="outline" onClick={() => guard(() => setPaying(r))}>{t.markPaid}</Button>
                    </div>
                  </Card>
                ))}
              </div>
            ))
          )}

          {!tp.isLoading && !tp.data?.published && (data?.students.length ?? 0) > 0 && (
            <Card className="space-y-2 bg-primary-soft">
              <p className="text-sm">
                <b>{t.pf.homeCard[0]}</b>
                {t.pf.homeCard[1]}
              </p>
              <Button asChild size="sm"><Link to="/profile">{t.pf.createPage}</Link></Button>
            </Card>
          )}

          {view.afterRem > 0 && (
            <Card className="flex items-center gap-3 bg-primary-soft">
              <Sparkles className="size-5 shrink-0 text-primary" />
              <p className="text-sm">
                {t.collectedAfter} <b className="text-primary">{rupees(view.afterRem)}</b>
              </p>
            </Card>
          )}

          {!data!.profile?.upi_id && data!.students.length > 0 && (
            <Card className="space-y-2">
              <p className="text-sm">
                <b>{t.upiNudge[0]}</b>
                {t.upiNudge[1]}
              </p>
              <Button asChild size="sm" variant="outline"><Link to="/settings">{t.addUpi}</Link></Button>
            </Card>
          )}
        </div>
      )}
      <PaymentSheet
        student={paying?.student ?? null}
        month={month}
        pending={paying?.pending ?? 0}
        open={!!paying}
        onOpenChange={(o) => !o && setPaying(null)}
      />
    </AppShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "success" | "warning" }) {
  const c = tone === "success" ? "text-success" : tone === "warning" ? "text-warning-foreground" : "text-foreground";
  return (
    <Card className="p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`font-display text-base font-bold ${c}`}>{rupees(value)}</p>
    </Card>
  );
}
