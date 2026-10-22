import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Check, MessageCircle, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/pending-database";
import { AppShell, Card } from "@/components/AppShell";
import { StudentForm } from "@/components/StudentForm";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/lib/app-data";
import { waLink } from "@/lib/format";
import { useT } from "@/lib/i18n";
import type { Database } from "@/lib/pending-database";

type Enquiry = Database["public"]["Tables"]["enquiries"]["Row"];
const STATUSES = ["new", "contacted", "demo", "joined", "lost"] as const;
type Status = (typeof STATUSES)[number];
const NEXT: Record<Status, Status[]> = {
  new: ["contacted", "lost"],
  contacted: ["demo", "joined", "lost"],
  demo: ["joined", "lost"],
  joined: [],
  lost: ["contacted"],
};
export const ENQ_KEY = ["enquiries"];

export const Route = createFileRoute("/_authenticated/enquiries")({
  head: () => ({ meta: [{ title: "Enquiries — FeeBook" }] }),
  component: EnquiriesPage,
});

function EnquiriesPage() {
  const { data } = useAppData();
  const { t } = useT();
  const E = t.enq;
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Status | "all">("all");
  const [adding, setAdding] = useState<Enquiry | null>(null);
  const q = useQuery({
    queryKey: ENQ_KEY,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return rows;
    },
  });

  const rows = q.data ?? [];
  const counts = STATUSES.reduce((a, s) => ({ ...a, [s]: rows.filter((r) => r.status === s).length }), {} as Record<Status, number>);
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const tutorName = data?.profile?.full_name ?? "";

  async function move(e: Enquiry, status: Status) {
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", e.id);
    if (error) {
      toast.error(t.couldNotSave);
      return;
    }
    qc.setQueryData<Enquiry[]>(ENQ_KEY, (d) => d?.map((x) => (x.id === e.id ? { ...x, status } : x)));
    void qc.invalidateQueries({ queryKey: ["my-growth"] }); // Home's "new enquiries" count
    if (status === "joined" && !e.student_id) setAdding({ ...e, status });
  }

  async function remove(e: Enquiry) {
    if (!window.confirm(E.removeConfirm)) return;
    const { error } = await supabase.from("enquiries").delete().eq("id", e.id);
    if (error) {
      toast.error(t.couldNotSave);
      return;
    }
    qc.setQueryData<Enquiry[]>(ENQ_KEY, (d) => d?.filter((x) => x.id !== e.id));
    void qc.invalidateQueries({ queryKey: ["my-growth"] });
  }

  async function linkStudent(e: Enquiry, studentId: string) {
    await supabase.from("enquiries").update({ student_id: studentId }).eq("id", e.id);
    qc.setQueryData<Enquiry[]>(ENQ_KEY, (d) => d?.map((x) => (x.id === e.id ? { ...x, student_id: studentId } : x)));
  }

  const gradeLabel = (g: number | null) => (g == null ? "" : g === 0 ? t.find.kg : g === 13 ? t.find.college : t.find.classN(g));
  const days = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

  return (
    <AppShell title={E.inboxTitle}>
      <div className="space-y-4">
        {/* Pipeline counts, doubling as filters */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist">
          {(["all", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={filter === s}
              onClick={() => setFilter(s)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${filter === s ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {s === "all" ? E.all : E.statuses[s]} <span className="opacity-80">{s === "all" ? rows.length : counts[s]}</span>
            </button>
          ))}
        </div>

        {q.isPending ? (
          <div className="space-y-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
            ))}
          </div>
        ) : q.isError ? (
          <Card className="text-center text-muted-foreground">{t.couldNotLoad}</Card>
        ) : shown.length === 0 ? (
          <Card className="text-center text-muted-foreground">{E.inboxEmpty}</Card>
        ) : (
          <ul className="space-y-3">
            {shown.map((e) => {
              const st = e.status as Status;
              const what = [gradeLabel(e.grade), e.subject, e.level ? t.find.levels[e.level]?.[0] : ""].filter(Boolean).join(" · ");
              return (
                <li key={e.id}>
                  <Card className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold">{e.parent_name}</p>
                        {what && <p className="text-sm">{what}</p>}
                        <p className="text-sm text-muted-foreground">
                          {[e.place, e.mode ? t.find.modes[e.mode] : "", e.preferred_time].filter(Boolean).join(" · ")}
                        </p>
                        {e.message && <p className="mt-1 text-sm">“{e.message}”</p>}
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-block rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{E.statuses[st]}</span>
                        <p className="mt-1 text-xs text-muted-foreground">{E.ago(days(e.created_at))}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button asChild size="sm" variant="whatsapp" className="h-11">
                        <a
                          href={waLink(e.phone, E.replyMsg(e.parent_name, tutorName))}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => st === "new" && void move(e, "contacted")}
                        >
                          <MessageCircle /> {E.whatsapp}
                        </a>
                      </Button>
                      {st === "joined" ? (
                        e.student_id ? (
                          <span className="inline-flex h-11 items-center justify-center gap-1 text-sm font-semibold text-success">
                            <Check className="size-4" /> {E.addedStudent}
                          </span>
                        ) : (
                          <Button size="sm" variant="outline" className="h-11" onClick={() => setAdding(e)}>
                            <UserPlus /> {E.addStudent}
                          </Button>
                        )
                      ) : (
                        <Button size="sm" variant="ghost" className="h-11 text-muted-foreground" onClick={() => remove(e)} aria-label={E.remove}>
                          <Trash2 /> {E.remove}
                        </Button>
                      )}
                    </div>
                    {NEXT[st].length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-sm">
                        <span className="text-muted-foreground">{E.moveTo}</span>
                        {NEXT[st].map((n) => (
                          <Button key={n} size="sm" variant="outline" className="h-11" onClick={() => move(e, n)}>
                            {E.statuses[n]}
                          </Button>
                        ))}
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-center text-xs text-muted-foreground">{E.purgeNote}</p>
      </div>
      <StudentForm
        open={!!adding}
        onOpenChange={(o) => !o && setAdding(null)}
        prefill={adding ? { parent_name: adding.parent_name, parent_phone: adding.phone, subjects: adding.subject, grade: adding.grade, school: adding.place } : null}
        onSaved={(id) => adding && void linkStudent(adding, id)}
      />
    </AppShell>
  );
}
