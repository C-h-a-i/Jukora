import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ListPlus, Plus, Search } from "lucide-react";
import { AppShell, Card } from "@/components/AppShell";
import { StudentForm } from "@/components/StudentForm";
import { ImportStudents } from "@/components/ImportStudents";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppData, useWriteGuard } from "@/lib/app-data";
import { rupees } from "@/lib/format";
import { LINE_BLOCK, LINE_EDGE, subjectColor } from "@/lib/subject-colors";
import { StatusPill } from "@/components/fee-actions";
import { buildMonthRows, monthKey } from "@/lib/fees";

export const Route = createFileRoute("/_authenticated/students/")({
  head: () => ({ meta: [{ title: "Students — Jukora" }] }),
  component: StudentsPage,
});

function StudentsPage() {
  const { data, usesBatches } = useAppData();
  const { t } = useT();
  const guard = useWriteGuard();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"active" | "inactive" | "all">("active");
  const [batch, setBatch] = useState("");
  const [subject, setSubject] = useState("");
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);

  const subjects = useMemo(
    () => [...new Set(data?.students.flatMap((s) => s.subjects) ?? [])].sort(),
    [data],
  );
  const list = useMemo(() => {
    const t = q.toLowerCase().trim();
    return (data?.students ?? []).filter(
      (s) =>
        (status === "all" || (status === "active") === s.active) &&
        (!batch || s.batch_id === batch) &&
        (!subject || s.subjects.includes(subject)) &&
        (!t ||
          s.name.toLowerCase().includes(t) ||
          s.parent_name.toLowerCase().includes(t) ||
          s.parent_phone.includes(t)),
    );
  }, [data, q, status, batch, subject]);

  const sel = "h-11 rounded-xl border-2 border-ink bg-card px-3 text-sm font-semibold";
  // This month's paid / partial / unpaid status for each student.
  const statusById = useMemo(() => {
    if (!data) return new Map<string, "paid" | "partial" | "unpaid">();
    const rows = buildMonthRows(
      data.students,
      data.payments,
      data.reminders,
      monthKey(new Date()),
      new Date(),
    );
    return new Map(rows.map((r) => [r.student.id, r.status]));
  }, [data]);

  return (
    <AppShell
      title={t.students}
      action={
        <Button size="sm" onClick={() => guard(() => setAdding(true))}>
          <Plus /> {t.add}
        </Button>
      }
    >
      <div className="space-y-3">
        {(data?.students.length ?? 0) < 5 ? (
          <Card className="space-y-2">
            <p className="text-sm">
              <b>{t.haveList[0]}</b>
              {t.haveList[1]}
            </p>
            <Button size="sm" variant="outline" onClick={() => guard(() => setImporting(true))}>
              <ListPlus /> {t.addMany}
            </Button>
          </Card>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => guard(() => setImporting(true))}
          >
            <ListPlus /> {t.addMany}
          </Button>
        )}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label={t.searchPh}
            placeholder={t.searchPh}
            className="h-11 rounded-xl bg-card pl-9"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <select
            aria-label={t.statusLabel}
            className={sel}
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="active">{t.active}</option>
            <option value="inactive">{t.inactive}</option>
            <option value="all">{t.all}</option>
          </select>
          {usesBatches && (
            <select
              aria-label={t.batchOptional}
              className={sel}
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
            >
              <option value="">{t.allBatches}</option>
              {data?.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          {subjects.length > 0 && (
            <select
              aria-label={t.subjects}
              className={sel}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              <option value="">{t.allSubjects}</option>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
        </div>
        {list.length === 0 ? (
          <Card className="text-center text-muted-foreground">
            {data?.students.length ? t.noMatch : t.noStudents}
          </Card>
        ) : (
          list.map((s) => (
            <Link key={s.id} to="/students/$id" params={{ id: s.id }} className="block">
              <Card
                className={`flex items-center justify-between gap-3 border-l-[8px] p-3.5 ${LINE_EDGE[subjectColor(s.subjects[0])]}`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {s.name}
                    {!s.active && (
                      <span className="ml-2 text-sm text-muted-foreground">{t.inactiveTag}</span>
                    )}
                  </p>
                  <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                    {s.subjects.slice(0, 3).map((sub) => (
                      <span
                        key={sub}
                        className={`size-2.5 shrink-0 rounded-full border border-ink ${LINE_BLOCK[subjectColor(sub)]}`}
                        aria-hidden
                      />
                    ))}
                    {[
                      s.subjects.join(", "),
                      usesBatches && data?.batches.find((b) => b.id === s.batch_id)?.name,
                    ]
                      .filter(Boolean)
                      .join(" · ") || s.parent_name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display font-bold">{rupees(s.monthly_fee)}</p>
                  <div className="mt-1 flex items-center justify-end gap-2">
                    <span className="text-sm text-muted-foreground">{t.dueDay(s.due_day)}</span>
                    {s.active && statusById.get(s.id) && (
                      <StatusPill status={statusById.get(s.id)!} />
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
      <StudentForm open={adding} onOpenChange={setAdding} />
      <ImportStudents open={importing} onOpenChange={setImporting} />
    </AppShell>
  );
}
