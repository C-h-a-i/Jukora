import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Card } from "@/components/AppShell";
import { MonthSwitcher } from "@/components/fee-actions";
import { LifetimeCard, valueStats } from "@/components/ValueStats";
import { useAppData } from "@/lib/app-data";
import { monthKey } from "@/lib/fees";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/summary")({
  head: () => ({ meta: [{ title: "Monthly summary — FeeBook" }] }),
  component: SummaryPage,
});

function SummaryPage() {
  const { data } = useAppData();
  const { t } = useT();
  const [month, setMonth] = useState(monthKey(new Date()));
  const v = data ? valueStats(data, month) : null;
  return (
    <AppShell title={t.summaryTitle}>
      {data && v && (
        <div className="space-y-4">
          <LifetimeCard data={data} />
          <MonthSwitcher month={month} onChange={setMonth} />
          <Card className="divide-y p-0">
            <Row label={t.totalCollected} value={rupees(v.monthCollected)} />
            <Row label={t.remindersSent} value={String(v.monthReminders)} />
            <Row label={t.collectedAfterReminders} value={rupees(v.monthAfter)} highlight />
          </Card>
          <p className="text-center text-sm text-muted-foreground">{t.basedOn}</p>
        </div>
      )}
    </AppShell>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-display font-bold ${highlight ? "text-primary" : ""}`}>{value}</span>
    </div>
  );
}
