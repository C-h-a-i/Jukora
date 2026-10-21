import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { MapPin, MessageCircle, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { SITE_URL } from "@/lib/config";
import { gradeLabel } from "@/lib/filters";
import { rupees, waLink } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { subjectLabel } from "@/lib/subjects";

/**
 * Open parent requests that fit this tutor's subjects and classes (from get_matching_leads).
 * The tutor contacts the parent on WhatsApp. TODO: notify tutors automatically when a lead arrives.
 */
export function MatchingLeads({ published, slug, tutorName }: { published: boolean; slug: string | null; tutorName: string }) {
  const { t, lang } = useT();
  const L = t.lead;
  const q = useQuery({
    queryKey: ["matching-leads"],
    enabled: published,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_matching_leads", { _limit: 10 });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (!published) return null;
  if (q.isPending || q.isError || !q.data.length) return null;

  const link = slug ? `${SITE_URL}/t/${slug}` : SITE_URL;
  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2">
        <Users className="size-5 text-primary" aria-hidden />
        <h2 className="text-lg font-bold">{L.tutorTitle(q.data.length)}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{L.tutorHelp}</p>
      <ul className="space-y-2">
        {q.data.map((l) => {
          const what = [l.subject ? subjectLabel(l.subject, lang) : "", l.grade != null ? gradeLabel(t, l.grade) : ""].filter(Boolean).join(" · ");
          return (
            <li key={l.id} className="space-y-2 rounded-xl border p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{what || L.anySubject}</p>
                  <p className="text-sm text-muted-foreground">
                    {l.parent_name}
                    {l.place_name ? ` · ${l.place_name}` : ""}
                    {l.budget_max ? ` · ${L.upTo(rupees(l.budget_max))}` : ""}
                  </p>
                  {l.note && <p className="mt-1 text-sm">“{l.note}”</p>}
                </div>
                {l.local && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
                    <MapPin className="size-3" aria-hidden />
                    {L.local}
                  </span>
                )}
              </div>
              <Button asChild size="sm" className="h-11 w-full">
                <a href={waLink(l.phone, L.tutorMsg(l.parent_name, tutorName, what, link))} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" aria-hidden />
                  {L.message}
                </a>
              </Button>
            </li>
          );
        })}
      </ul>
      {!slug && (
        <Button asChild variant="outline" size="sm">
          <Link to="/profile">{t.pf.createPage}</Link>
        </Button>
      )}
    </Card>
  );
}
