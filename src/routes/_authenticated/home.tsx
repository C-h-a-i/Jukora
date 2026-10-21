import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ArrowRight, BadgeCheck, Copy, Eye, Inbox, IndianRupee, MessageCircle, QrCode, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { InstallCard } from "@/components/InstallApp";
import { MatchingLeads } from "@/components/MatchingLeads";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTutorProfile } from "@/lib/tutor-profile";
import { useAppData } from "@/lib/app-data";
import { SITE_URL } from "@/lib/config";
import { buildMonthRows, monthKey } from "@/lib/fees";
import { rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { nextProfileSteps, profileCompleteness } from "@/lib/profile";

// Home after login: the tutor's growth (page, views, enquiries, sharing). Fee tracking is the Fees tab.
export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({ meta: [{ title: "Home — FeeBook" }] }),
  component: HomePage,
});

interface Growth {
  views_7d: number;
  views_30d: number;
  enquiries_30d: number;
  by_status: Record<string, number>;
}

function HomePage() {
  const { data } = useAppData();
  const { t } = useT();
  const G = t.gh;
  const tp = useTutorProfile();
  const page = tp.data ?? null;
  const live = !!page?.published && !!page.slug;
  const url = page?.slug ? `${SITE_URL}/t/${page.slug}` : "";

  const growth = useQuery({
    queryKey: ["my-growth"],
    enabled: !!page,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: g, error } = await supabase.rpc("get_my_growth");
      if (error) throw error;
      return g as unknown as Growth;
    },
  });

  // A one-line fee summary, so tutors still see money at a glance.
  const fees = useMemo(() => {
    if (!data || data.students.length === 0) return null;
    const rows = buildMonthRows(data.students, data.payments, data.reminders, monthKey(new Date()), new Date());
    const pending = rows.reduce((a, r) => a + r.pending, 0);
    return { pending };
  }, [data]);

  const missingConsent = data?.students.filter((x) => !x.consent_method).length ?? 0;
  const completeness = page ? profileCompleteness(page) : 0;
  const next = page ? nextProfileSteps(page).slice(0, 3) : [];
  const newEnq = growth.data?.by_status["new"] ?? 0;

  return (
    <AppShell title={t.hi(data?.profile?.full_name?.split(" ")[0] ?? "")}>
      <div className="space-y-4">
        <InstallCard />

        {/* Profile completeness */}
        <Card className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold">{page ? G.complete(completeness) : G.pageTitle}</p>
              <p className={`text-sm ${live ? "font-semibold text-success" : "text-muted-foreground"}`}>{live ? G.live : G.draft}</p>
            </div>
            <span className="font-display text-2xl font-extrabold text-primary" aria-hidden>
              {completeness}%
            </span>
          </div>
          <Progress value={completeness} aria-label={G.complete(completeness)} />
          {next.length > 0 && (
            <p className="text-sm">
              <span className="text-muted-foreground">{G.addNext}</span> {next.map((k) => G.checklist[k]).join(", ")}
            </p>
          )}
          <Button asChild className="h-11 w-full">
            <Link to="/profile">
              {page ? G.editPage : G.createPage} <ArrowRight />
            </Link>
          </Button>
        </Card>

        {/* Views and enquiries */}
        {page && (
          <div className="grid grid-cols-3 gap-2">
            <Stat icon={<Eye className="size-4" />} value={growth.data?.views_7d} label={G.views7} />
            <Stat icon={<Eye className="size-4" />} value={growth.data?.views_30d} label={G.views30} />
            <Stat icon={<Inbox className="size-4" />} value={growth.data?.enquiries_30d} label={G.enquiries30} />
          </div>
        )}
        {newEnq > 0 && (
          <Card className="flex items-center justify-between gap-3 bg-primary-soft">
            <p className="font-semibold">{G.newEnquiries(newEnq)}</p>
            <Button asChild size="sm" className="h-11">
              <Link to="/enquiries">{G.openInbox}</Link>
            </Button>
          </Card>
        )}

        <MatchingLeads published={live} slug={page?.slug ?? null} tutorName={data?.profile?.full_name ?? ""} />

        {/* Share link */}
        {live && (
          <Card className="space-y-3">
            <p className="font-bold">{G.shareTitle}</p>
            <p className="text-sm text-muted-foreground">{G.shareHelp}</p>
            <p className="truncate rounded-lg bg-secondary px-3 py-2 font-mono text-sm">{url.replace(/^https:\/\//, "")}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button asChild variant="whatsapp" className="col-span-2 h-11">
                <a href={`https://wa.me/?text=${encodeURIComponent(t.pf.shareText(url))}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> {t.pf.shareWa}
                </a>
              </Button>
              <Button
                variant="outline"
                className="h-11"
                onClick={() => {
                  navigator.clipboard?.writeText(url);
                  toast.success(t.pf.linkCopied);
                }}
              >
                <Copy /> {t.pf.copyLink}
              </Button>
              <Button asChild variant="outline" className="h-11">
                <Link to="/profile">
                  <QrCode /> {G.posters}
                </Link>
              </Button>
            </div>
            <Button asChild variant="ghost" className="h-11 w-full">
              <Link to="/reviews">
                <Star /> {t.rv.myTitle}
              </Link>
            </Button>
          </Card>
        )}

        {missingConsent > 0 && (
          <Card className="space-y-2 bg-warning-soft">
            <p className="text-sm">{t.consent.nudge(missingConsent)}</p>
            <Button asChild size="sm" variant="outline" className="h-11">
              <Link to="/students" search={{ consent: "missing" }}>{t.consent.review}</Link>
            </Button>
          </Card>
        )}

        {/* Fee tracking, framed as what unlocks verified badges */}
        <Card className="space-y-2">
          <p className="flex items-center gap-2 font-bold">
            <BadgeCheck className="size-5 text-success" /> {G.badgesTitle}
          </p>
          <p className="text-sm text-muted-foreground">{G.badgesHelp}</p>
          {fees && (
            <p className="flex items-center gap-2 text-sm font-medium">
              <IndianRupee className="size-4" />
              {fees.pending > 0 ? G.feesThisMonth(rupees(fees.pending)) : G.allCollected} · {G.badgesStudents(data?.students.length ?? 0)}
            </p>
          )}
          <Button asChild size="sm" variant="outline" className="h-11">
            <Link to="/fees">{G.goFees}</Link>
          </Button>
        </Card>
      </div>
    </AppShell>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number | undefined; label: string }) {
  return (
    <Card className="p-3">
      <p className="flex items-center gap-1 text-muted-foreground">{icon}</p>
      <p className="font-display text-xl font-bold">{value ?? "–"}</p>
      <p className="text-xs leading-tight text-muted-foreground">{label}</p>
    </Card>
  );
}
