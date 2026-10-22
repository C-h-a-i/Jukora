import { Navigate, createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Card } from "@/components/AppShell";
import { valueStats } from "@/components/ValueStats";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/lib/app-data";
import { SUPPORT_CONTACT, SUPPORT_WA_LINK, PLAN_PRICE } from "@/lib/config";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/paywall")({
  head: () => ({ meta: [{ title: "Continue with FeeBook" }] }),
  component: Paywall,
});

function Paywall() {
  const { data, access } = useAppData();
  const { t } = useT();
  const v = data ? valueStats(data) : null;
  // Nothing to pay while FeeBook is free.
  if (data && !data.billingEnabled) return <Navigate to="/home" replace />;

  return (
    <AppShell title={t.yourPlan}>
      {data && v && (
        <div className="space-y-4">
          {data.subscription?.notice && (
            <Card className="bg-warning-soft text-warning-foreground">
              {data.subscription.notice.startsWith("We could not verify")
                ? t.noticeRejected
                : data.subscription.notice.startsWith("Payment received")
                  ? t.noticeReceived
                  : data.subscription.notice}{" "}
              {t.contact} <a className="font-bold underline" href={SUPPORT_WA_LINK} target="_blank" rel="noreferrer">{SUPPORT_CONTACT}</a>
            </Card>
          )}
          <Card className="space-y-4 bg-hero py-8 text-center text-primary-foreground">
            <h2 className="text-2xl font-bold">{t.continueFor(PLAN_PRICE)}</h2>
            <p className="opacity-90">
              {access.canWrite ? t.accessActive : t.dataSafe}
            </p>
            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="rounded-xl bg-primary-foreground/10 p-3">
                <p className="text-sm opacity-80">{t.helpedCollect}</p>
                <p className="font-display text-xl font-bold">{rupees(v.lifetimeAfter)}</p>
              </div>
              <div className="rounded-xl bg-primary-foreground/10 p-3">
                <p className="text-sm opacity-80">{t.totalTracked}</p>
                <p className="font-display text-xl font-bold">{rupees(v.lifetimeCollected)}</p>
              </div>
            </div>
            <p className="text-sm opacity-90">{t.valueLine}</p>
            <Button asChild variant="accent" size="lg" className="w-full"><Link to="/pay">{t.payWithUpi(PLAN_PRICE)}</Link></Button>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
