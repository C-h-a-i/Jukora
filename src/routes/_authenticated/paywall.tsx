import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Card } from "@/components/AppShell";
import { valueStats } from "@/components/ValueStats";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/lib/app-data";
import { SUPPORT_CONTACT, SUPPORT_WA_LINK, PLAN_PRICE } from "@/lib/config";
import { rupees } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/paywall")({
  head: () => ({ meta: [{ title: "Continue with FeeBook" }] }),
  component: Paywall,
});

function Paywall() {
  const { data, access } = useAppData();
  const v = data ? valueStats(data) : null;
  return (
    <AppShell title="Your plan">
      {data && v && (
        <div className="space-y-4">
          {data.subscription?.notice && (
            <Card className="bg-warning-soft text-warning-foreground">
              {data.subscription.notice} Contact: <a className="font-bold underline" href={SUPPORT_WA_LINK} target="_blank" rel="noreferrer">{SUPPORT_CONTACT}</a>
            </Card>
          )}
          <Card className="space-y-4 bg-hero py-8 text-center text-primary-foreground">
            <h2 className="text-2xl font-bold">Continue for ₹{PLAN_PRICE}/month</h2>
            <p className="opacity-90">
              {access.canWrite ? "Your access is active." : "Your data is safe. Renew to keep adding students and payments."}
            </p>
            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="rounded-xl bg-primary-foreground/10 p-3">
                <p className="text-xs opacity-80">FeeBook helped you collect</p>
                <p className="font-display text-xl font-bold">{rupees(v.lifetimeAfter)}</p>
              </div>
              <div className="rounded-xl bg-primary-foreground/10 p-3">
                <p className="text-xs opacity-80">Total fees tracked</p>
                <p className="font-display text-xl font-bold">{rupees(v.lifetimeCollected)}</p>
              </div>
            </div>
            <p className="text-sm opacity-90">Recover just one late fee and FeeBook pays for itself for months.</p>
            <Button asChild variant="accent" size="lg" className="w-full"><Link to="/pay">Pay ₹{PLAN_PRICE} with UPI</Link></Button>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
