import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Copy,
  ExternalLink,
  Eye,
  Inbox,
  IndianRupee,
  MessageCircle,
  Pencil,
  QrCode,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/pending-database";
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
  head: () => ({ meta: [{ title: "Home — Jukora" }] }),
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
    const rows = buildMonthRows(
      data.students,
      data.payments,
      data.reminders,
      monthKey(new Date()),
      new Date(),
    );
    const pending = rows.reduce((a, r) => a + r.pending, 0);
    return { pending };
  }, [data]);

  const completeness = page ? profileCompleteness(page) : 0;
  const next = page ? nextProfileSteps(page).slice(0, 3) : [];
  const newEnq = growth.data?.by_status["new"] ?? 0;

  return (
    <AppShell title={t.hi(data?.profile?.full_name?.split(" ")[0] ?? "")}>
      <div className="space-y-4">
        {/* Your page comes first: visibility is the point of Jukora. */}
        {!page ? (
          <Card className="space-y-3 border-2 border-primary">
            <h2 className="font-display text-xl font-bold">{G.getFound}</h2>
            <p className="text-sm text-muted-foreground">{G.getFoundHelp}</p>
            <Button asChild size="lg" className="h-12 w-full">
              <Link to="/profile">
                {G.createPage} <ArrowRight />
              </Link>
            </Button>
          </Card>
        ) : (
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              {page.photo_url ? (
                <img
                  src={page.photo_url}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div
                  className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-xl font-bold text-primary"
                  aria-hidden
                >
                  {initials(data?.profile?.full_name ?? "")}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-bold">
                  {data?.profile?.full_name}
                </p>
                {page.headline && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{page.headline}</p>
                )}
                <p
                  className={`mt-1 text-sm font-semibold ${live ? "text-success" : "text-muted-foreground"}`}
                >
                  {live ? G.live : G.draft}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span>{G.complete(completeness)}</span>
              </div>
              <Progress value={completeness} aria-label={G.complete(completeness)} />
              {next.length > 0 && (
                <p className="text-sm">
                  <span className="text-muted-foreground">{G.addNext}</span>{" "}
                  {next.map((k) => G.checklist[k]).join(", ")}
                </p>
              )}
            </div>

            {live ? (
              <div className="space-y-2">
                <Button asChild variant="whatsapp" size="lg" className="h-12 w-full">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(t.pf.shareText(url))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle /> {t.pf.shareWa}
                  </a>
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    className="h-auto min-h-11 whitespace-normal px-2 py-2 leading-tight"
                    onClick={() => {
                      navigator.clipboard?.writeText(url);
                      toast.success(t.pf.linkCopied);
                    }}
                  >
                    <Copy /> {t.pf.copyLink}
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-auto min-h-11 whitespace-normal px-2 py-2 leading-tight"
                  >
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink /> {G.viewPage}
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-auto min-h-11 whitespace-normal px-2 py-2 leading-tight"
                  >
                    <Link to="/profile">
                      <QrCode /> {G.posters}
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-auto min-h-11 whitespace-normal px-2 py-2 leading-tight"
                  >
                    <Link to="/profile">
                      <Pencil /> {G.editPage}
                    </Link>
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">{G.shareHelp}</p>
              </div>
            ) : (
              <Button asChild size="lg" className="h-12 w-full">
                <Link to="/profile">
                  {G.finishPublish} <ArrowRight />
                </Link>
              </Button>
            )}
          </Card>
        )}

        {/* Is it working? */}
        {page && (
          <div className="grid grid-cols-3 gap-2">
            <Stat
              icon={<Eye className="size-4" />}
              value={growth.data?.views_7d}
              label={G.views7}
            />
            <Stat
              icon={<Eye className="size-4" />}
              value={growth.data?.views_30d}
              label={G.views30}
            />
            <Stat
              icon={<Inbox className="size-4" />}
              value={growth.data?.enquiries_30d}
              label={G.enquiries30}
            />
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

        <MatchingLeads
          published={live}
          slug={page?.slug ?? null}
          tutorName={data?.profile?.full_name ?? ""}
        />

        {live && (
          <Button asChild variant="outline" className="h-11 w-full justify-start">
            <Link to="/reviews">
              <Star /> {t.rv.myTitle}
            </Link>
          </Button>
        )}

        <InstallCard />

        {/* Fee tracking: a supporting feature that also earns the verified badges. */}
        <Card className="space-y-2">
          <p className="flex items-center gap-2 font-bold">
            <IndianRupee className="size-5 text-primary" /> {G.runTitle}
          </p>
          {fees && (
            <p className="text-sm font-medium">
              {fees.pending > 0 ? G.feesThisMonth(rupees(fees.pending)) : G.allCollected}
            </p>
          )}
          <p className="flex gap-2 text-sm text-muted-foreground">
            <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            <span>{G.badgesHelp}</span>
          </p>
          <Button asChild size="sm" variant="outline" className="h-11">
            <Link to="/fees">{G.goFees}</Link>
          </Button>
        </Card>
      </div>
    </AppShell>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: number | undefined;
  label: string;
}) {
  return (
    <Card className="p-3">
      <p className="flex items-center gap-1 text-muted-foreground">{icon}</p>
      <p className="font-display text-xl font-bold">{value ?? "–"}</p>
      <p className="text-xs leading-tight text-muted-foreground">{label}</p>
    </Card>
  );
}
