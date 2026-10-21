import { Card } from "@/components/AppShell";
import type { AppData } from "@/lib/app-data";
import { monthKey, paymentsMarkedIn, sumAfterReminders } from "@/lib/fees";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";

export function valueStats(data: AppData, month = monthKey(new Date())) {
  const mp = paymentsMarkedIn(data.payments, month);
  return {
    monthCollected: mp.reduce((a, p) => a + p.amount, 0),
    monthReminders: data.reminders.filter((r) => monthKey(new Date(r.sent_at)) === month).length,
    monthAfter: sumAfterReminders(mp, data.reminders),
    lifetimeAfter: sumAfterReminders(data.payments, data.reminders),
    lifetimeCollected: data.payments.reduce((a, p) => a + p.amount, 0),
  };
}

export function LifetimeCard({ data }: { data: AppData }) {
  const v = valueStats(data);
  const { t } = useT();
  return (
    <Card className="bg-hero text-primary-foreground">
      <p className="text-sm opacity-80">{t.lifetime}</p>
      <p className="font-display text-3xl font-bold">{rupees(v.lifetimeAfter)}</p>
      <p className="text-sm opacity-80">{t.lifetimeSub}</p>
    </Card>
  );
}
