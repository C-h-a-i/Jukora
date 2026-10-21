import { Link, useNavigate } from "@tanstack/react-router";
import { PLAN_PRICE } from "@/lib/config";
import { Home, Users, Send, Settings, Loader2 } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useAppData } from "@/lib/app-data";
import { fmtDate } from "@/lib/format";

const tabs = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/students", label: "Students", icon: Users },
  { to: "/remind", label: "Remind", icon: Send },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  const { data, isLoading, error, access } = useAppData();
  const navigate = useNavigate();

  useEffect(() => {
    if (data && !data.profile?.user_type) navigate({ to: "/onboarding" });
  }, [data, navigate]);

  return (
    <div className="mx-auto min-h-screen max-w-xl pb-24">
      <header className="sticky top-0 z-20 border-b bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{title}</h1>
          {action}
        </div>
      </header>
      {data && <PlanBanner />}
      <main className="px-4 pt-4">
        {isLoading ? (
          <div className="flex justify-center py-20 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : error ? (
          <p className="py-10 text-center text-destructive">Could not load your data. Please refresh.</p>
        ) : (
          children
        )}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {tabs.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground"
              activeProps={{ className: "text-primary" }}
            >
              <t.icon className="size-5" />
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      {!access.canWrite && data && <span className="sr-only">Read-only</span>}
    </div>
  );
}

function PlanBanner() {
  const { access, data } = useAppData();
  const base = "mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm";
  if (access.mode === "expired") {
    return (
      <div className={`${base} bg-warning-soft text-warning-foreground`}>
        <span>{data?.subscription?.notice ?? "Your plan has ended. You can view, but not edit."}</span>
        <Link to="/paywall" className="shrink-0 font-bold underline">Renew</Link>
      </div>
    );
  }
  if (access.banner === "trial" || access.banner === "trial-ending") {
    const urgent = access.banner === "trial-ending";
    return (
      <div className={`${base} ${urgent ? "bg-warning-soft text-warning-foreground" : "bg-primary-soft text-primary"}`}>
        <span>
          {urgent
            ? `Your free trial ends in ${access.daysLeft} day${access.daysLeft === 1 ? "" : "s"}.`
            : `Free trial: ${access.daysLeft} days left`}
        </span>
        {urgent && <Link to="/pay" className="shrink-0 font-bold underline">Pay ₹{PLAN_PRICE}</Link>}
      </div>
    );
  }
  if (access.banner === "renew-soon" && access.endsAt) {
    return (
      <div className={`${base} bg-warning-soft text-warning-foreground`}>
        <span>Your plan ends on {fmtDate(access.endsAt)}.</span>
        <Link to="/pay" className="shrink-0 font-bold underline">Renew</Link>
      </div>
    );
  }
  if (access.banner === "pending") {
    return (
      <div className={`${base} bg-primary-soft text-primary`}>
        <span>Payment received. We are verifying it — full access meanwhile.</span>
      </div>
    );
  }
  return null;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border bg-card p-4 shadow-soft ${className}`}>{children}</div>;
}
