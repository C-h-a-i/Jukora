import { Link } from "@tanstack/react-router";
import { Check, IndianRupee, MapPin, MessageCircle, Plus, Sparkles, X } from "lucide-react";
import { Seal } from "@/components/Brand";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { rupees } from "@/lib/format";
import { useT, type Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/lang";
import type { MatchQuery } from "@/lib/match";
import { feeRange } from "@/lib/profile";
import type { TutorCard } from "@/lib/search";
import { useShortlist } from "@/lib/shortlist";
import { normalizeSubject, subjectLabel } from "@/lib/subjects";
import { LINE_BLOCK, LINE_EDGE, subjectColor } from "@/lib/subject-colors";
import { waLink } from "@/lib/format";
import { gradeLabel } from "@/lib/filters";

/** One-line "why this tutor" text. Verified reasons come from Jukora records. */
export function reasonText(t: Dict, c: TutorCard): { text: string; verified: boolean } {
  const r = t.results;
  const m = c.match_reason;
  switch (m.type) {
    case "school":
      return { text: r.reasonSchool(m.count, m.name), verified: true };
    case "society":
      return { text: r.reasonSociety(m.count, m.name), verified: true };
    case "lives_in_society":
      return { text: r.reasonLives(m.name), verified: false };
    case "level":
      return { text: r.reasonLevel(t.pf.strengthLabels[m.strength]?.[0] ?? m.strength), verified: false };
    case "board":
      return { text: r.reasonBoard(t.pf.boardLabels[m.board] ?? m.board.toUpperCase()), verified: false };
    case "near":
      return { text: r.reasonNear(m.area), verified: false };
    default:
      return { text: r.reasonSubject, verified: false };
  }
}

/** The WhatsApp message a parent sends, pre-filled with what they told us. */
export function enquiryText(t: Dict, lang: Lang, c: TutorCard, q: MatchQuery): string {
  const bits = [q.subject ? subjectLabel(q.subject, lang) : "", gradeLabel(t, q.grade), c.place_name ?? q.place ?? ""].filter(Boolean);
  return t.results.enquiryMsg(c.name, bits.join(", "));
}

function Avatar({ c, size = 64 }: { c: TutorCard; size?: number }) {
  const initials = c.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return c.photo_url ? (
    <img src={c.photo_url} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0 rounded-2xl object-cover" style={{ width: size, height: size }} />
  ) : (
    <div aria-hidden className="grid shrink-0 place-items-center rounded-2xl bg-primary/10 font-bold text-primary" style={{ width: size, height: size }}>
      {initials || "?"}
    </div>
  );
}

export function TutorResultCard({ c, q, rank }: { c: TutorCard; q: MatchQuery; rank?: number }) {
  const { t, lang } = useT();
  const r = t.results;
  const { has, toggle } = useShortlist();
  const reason = reasonText(t, c);
  const fees = c.fee_from || c.fee_to ? feeRange(c.fee_from, c.fee_to, rupees, t.pf.from) : null;
  const best = c.top_strength ? t.pf.strengthLabels[c.top_strength]?.[0] : null;
  const ret = c.retention;
  const saved = has(c.slug);

  return (
    <article className={`press rounded-2xl border-2 border-l-[10px] border-ink bg-card p-4 shadow-sticker sm:p-5 ${LINE_EDGE[subjectColor(c.subjects[0])]}`} aria-label={c.name}>
      <div className="flex gap-4">
        <Avatar c={c} />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold leading-tight">
            <Link to="/t/$slug" params={{ slug: c.slug }} className="hover:underline">
              {rank ? <span className="sr-only">{rank}. </span> : null}
              {c.name}
            </Link>
          </h2>
          {c.headline && <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{c.headline}</p>}
          {c.subjects.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {c.subjects.slice(0, 4).map((sub) => (
                <li key={sub} className={`rounded-full border-2 border-ink px-2 py-0.5 font-bold ${LINE_BLOCK[subjectColor(sub)]}`}>
                  {subjectLabel(normalizeSubject(sub) ?? sub, lang)}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {fees && (
              <span className="inline-flex items-center gap-1">
                <IndianRupee className="size-3.5" aria-hidden />
                {fees}
                <span className="text-muted-foreground">/ {t.pf.perMonth}</span>
              </span>
            )}
            {c.area && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden />
                {c.area}
              </span>
            )}
          </div>
        </div>
      </div>

      <p className={`mt-3 flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${reason.verified ? "border border-seal/25 bg-seal/[0.06]" : "bg-secondary font-medium"}`}>
        {reason.verified ? <Seal className="mt-0.5" /> : <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />}
        <span>
          {reason.text}
          <span className="block text-xs font-normal opacity-80">{reason.verified ? r.verified : r.selfReported}</span>
        </span>
      </p>

      <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {best && <li className="rounded-full border-2 border-ink bg-yuzu-soft px-2.5 py-1 font-semibold text-foreground">{best}</li>}
        {c.society_count && c.match_reason.type !== "society" && (
          <li className="inline-flex items-center gap-1.5 rounded-full border border-seal/25 bg-seal/[0.06] px-2.5 py-1 font-semibold">
            <Seal size="sm" />
            {r.reasonSociety(c.society_count, c.place_name ?? "")}
          </li>
        )}
        {ret?.avg_stay_months != null && (
          <li className="inline-flex items-center gap-1.5 rounded-full border border-seal/25 bg-seal/[0.06] px-2.5 py-1 font-semibold">
            <Seal size="sm" />
            {r.stays(ret.avg_stay_months)}
          </li>
        )}
        {ret?.reenrol_pct != null && (
          <li className="inline-flex items-center gap-1.5 rounded-full border border-seal/25 bg-seal/[0.06] px-2.5 py-1 font-semibold">
            <Seal size="sm" />
            {r.cameBack(ret.reenrol_pct)}
          </li>
        )}
        {c.modes.map((m) => (
          <li key={m} className="rounded-full border px-2.5 py-1 text-muted-foreground">
            {t.pf.modeLabels[m] ?? m}
          </li>
        ))}
        {c.missing.map((m) => (
          <li key={m} className="rounded-full bg-warning-soft px-2.5 py-1 font-semibold text-foreground">
            {r.missing[m]}
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-[1fr_auto_auto] gap-2">
        {c.enquiry_phone ? (
          <Button asChild className="h-11">
            <a href={waLink(c.enquiry_phone, enquiryText(t, lang, c, q))} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden />
              {r.whatsapp}
            </a>
          </Button>
        ) : (
          <span />
        )}
        <Button asChild variant="outline" className="h-11">
          <Link to="/t/$slug" params={{ slug: c.slug }}>
            {r.view}
          </Link>
        </Button>
        <Button
          type="button"
          variant={saved ? "secondary" : "outline"}
          className="h-11"
          aria-pressed={saved}
          onClick={() => {
            if (!toggle(c)) toast.error(r.compareMax);
          }}
        >
          {saved ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
          <span className="hidden sm:inline">{saved ? r.shortlisted : r.shortlist}</span>
          <span className="sr-only sm:hidden">{saved ? r.shortlisted : r.shortlist}</span>
        </Button>
      </div>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border bg-card p-5 motion-reduce:animate-none" aria-hidden>
      <div className="flex gap-4">
        <div className="size-16 rounded-2xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-1/2 rounded bg-muted" />
          <div className="h-4 w-3/4 rounded bg-muted" />
          <div className="h-4 w-1/3 rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 h-10 rounded-xl bg-muted" />
      <div className="mt-4 h-11 rounded-xl bg-muted" />
    </div>
  );
}

/** Sticky bottom bar: compare the shortlist, and WhatsApp the first shortlisted (or top) tutor. */
export function StickyActions({ top, q }: { top: TutorCard | undefined; q: MatchQuery }) {
  const { t, lang } = useT();
  const r = t.results;
  const { list, clear } = useShortlist();
  const [open, setOpen] = useState(false);
  const target = list[0] ?? top;
  if (!target && list.length === 0) return null;
  return (
    <>
      <aside className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <Button type="button" variant="outline" className="h-11" disabled={list.length < 2} onClick={() => setOpen(true)}>
            {r.compare(list.length)}
          </Button>
          {target?.enquiry_phone && (
            <Button asChild variant="whatsapp" className="h-11 flex-1">
              <a href={waLink(target.enquiry_phone, enquiryText(t, lang, target, q))} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" aria-hidden />
                <span className="truncate">
                  {r.whatsapp} {target.name.split(" ")[0]}
                </span>
              </a>
            </Button>
          )}
        </div>
      </aside>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{r.compareTitle}</DialogTitle>
          </DialogHeader>
          <CompareTable list={list} q={q} />
          <Button
            type="button"
            variant="ghost"
            className="h-11 justify-self-start"
            onClick={() => {
              clear();
              setOpen(false);
            }}
          >
            {r.clear}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CompareTable({ list, q }: { list: TutorCard[]; q: MatchQuery }) {
  const { t, lang } = useT();
  const r = t.results;
  const { toggle } = useShortlist();
  const dash = <span className="text-muted-foreground">{r.notYet}</span>;
  const rows: [string, (c: TutorCard) => React.ReactNode][] = [
    ["fees", (c) => (c.fee_from || c.fee_to ? feeRange(c.fee_from, c.fee_to, rupees, t.pf.from) : dash)],
    ["bestAt", (c) => (c.strengths.length ? c.strengths.map((s) => t.pf.strengthLabels[s]?.[0] ?? s).join(", ") : dash)],
    ["where", (c) => (c.modes.length ? c.modes.map((m) => t.pf.modeLabels[m] ?? m).join(", ") : dash)],
    ["area", (c) => c.area || dash],
    ["experience", (c) => (c.experience_years != null ? r.years(c.experience_years) : dash)],
    ["local", (c) => (c.school_count ?? c.society_count ? `${c.school_count ?? c.society_count} ✓` : dash)],
    ["stays", (c) => (c.retention?.avg_stay_months != null ? r.months(c.retention.avg_stay_months) : dash)],
    ["cameBack", (c) => (c.retention?.reenrol_pct != null ? `${c.retention.reenrol_pct}%` : dash)],
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-32" />
            {list.map((c) => (
              <th key={c.slug} scope="col" className="p-2 text-left align-top">
                <div className="flex items-start justify-between gap-2">
                  <Link to="/t/$slug" params={{ slug: c.slug }} className="font-bold hover:underline">
                    {c.name}
                  </Link>
                  <button type="button" onClick={() => toggle(c)} className="grid size-8 place-items-center rounded-full hover:bg-secondary" aria-label={`${r.remove}: ${c.name}`}>
                    <X className="size-4" />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, get]) => (
            <tr key={key} className="border-t">
              <th scope="row" className="p-2 text-left font-medium text-muted-foreground">
                {r.rows[key]}
              </th>
              {list.map((c) => (
                <td key={c.slug} className="p-2 align-top">
                  {get(c)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t">
            <td />
            {list.map((c) => (
              <td key={c.slug} className="p-2">
                {c.enquiry_phone && (
                  <Button asChild size="sm" className="h-11 w-full">
                    <a href={waLink(c.enquiry_phone, enquiryText(t, lang, c, q))} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="size-4" aria-hidden />
                      {r.whatsapp}
                    </a>
                  </Button>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
