import { Link, useNavigate } from "@tanstack/react-router";
import { PLAN_PRICE } from "@/lib/config";
import { Home, Inbox, IndianRupee, Users, Settings } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { PageSkeleton } from "@/components/PageSkeleton";
import { useAppData } from "@/lib/app-data";
import { fmtDate } from "@/lib/format";
import { useT, type Dict } from "@/lib/i18n";

const tabs = [
  { to: "/home", label: "tabHome", icon: Home },
  { to: "/enquiries", label: "tabEnquiries", icon: Inbox },
  { to: "/fees", label: "tabFees", icon: IndianRupee },
  { to: "/students", label: "tabStudents", icon: Users },
  { to: "/settings", label: "tabSettings", icon: Settings },
] as const;

/** Translate the server's English plan notices. */
function noticeText(notice: string | null | undefined, t: Dict) {
  if (!notice) return t.planEndedView;
  if (notice.startsWith("We could not verify")) return t.noticeRejected;
  if (notice.startsWith("Payment received")) return t.noticeReceived;
  return notice;
}

export function AppShell({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  const { data, isLoading, error, access } = useAppData();
  const { t } = useT();
  const navigate = useNavigate();

  useEffect(() => {
    if (data && !data.profile?.user_type) navigate({ to: "/onboarding" });
  }, [data, navigate]);

  return (
    <div className="mx-auto min-h-screen max-w-xl pb-24">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-black">{title}</h1>
          {action}
        </div>
      </header>
      {data && <PlanBanner />}
      <main className="px-4 pt-4">
        {isLoading ? (
<PageSkeleton />
        ) : error ? (
          <p className="py-10 text-center text-destructive">{t.couldNotLoad}</p>
        ) : (
          children
        )}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-card">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground"
              activeProps={{ className: "text-primary font-bold [&>svg]:box-content [&>svg]:rounded-full [&>svg]:bg-accent [&>svg]:px-3 [&>svg]:py-0.5 [&>svg]:text-on-light" }}
            >
              <tab.icon className="size-5" />
              {t[tab.label]}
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
  const { t, locale } = useT();
  const base = "mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm";
  if (access.mode === "expired") {
    return (
      <div className={`${base} bg-warning-soft text-warning-foreground`}>
        <span>{noticeText(data?.subscription?.notice, t)}</span>
        <Link to="/paywall" className="shrink-0 font-bold underline">{t.renew}</Link>
      </div>
    );
  }
  if (access.banner === "trial" || access.banner === "trial-ending") {
    const urgent = access.banner === "trial-ending";
    return (
      <div className={`${base} ${urgent ? "bg-warning-soft text-warning-foreground" : "bg-primary-soft text-primary"}`}>
        <span>
          {urgent ? t.trialEndsIn(access.daysLeft) : t.trialLeft(access.daysLeft)}
        </span>
        {urgent && <Link to="/pay" className="shrink-0 font-bold underline">{t.payPrice(PLAN_PRICE)}</Link>}
      </div>
    );
  }
  if (access.banner === "renew-soon" && access.endsAt) {
    return (
      <div className={`${base} bg-warning-soft text-warning-foreground`}>
        <span>{t.planEndsOn(fmtDate(access.endsAt, locale))}</span>
        <Link to="/pay" className="shrink-0 font-bold underline">{t.renew}</Link>
      </div>
    );
  }
  if (access.banner === "pending") {
    return (
      <div className={`${base} bg-primary-soft text-primary`}>
        <span>{t.verifying}</span>
      </div>
    );
  }
  return null;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border-2 border-ink bg-card p-4 shadow-[2px_2px_0_var(--ink)] ${className}`}>{children}</div>;
}
