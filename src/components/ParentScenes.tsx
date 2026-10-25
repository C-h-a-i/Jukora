import { Bookmark, CheckCircle2, MapPin, MessageCircle, School, Star } from "lucide-react";
import { Seal } from "@/components/Brand";
import { Initials, Scene, WaBubble } from "@/components/Showcase";
import { useT } from "@/lib/i18n";
import { subjectLabel } from "@/lib/subjects";
import { LINE_BLOCK, subjectColor } from "@/lib/subject-colors";

/**
 * Example scenes for the parent homepage. Every word comes from the app's own text (results, reviews,
 * enquiries, requests), so the scenes show what parents will really see; only names and numbers are made up.
 */

function SubjectTag({ subject }: { subject: string }) {
  const { lang } = useT();
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${LINE_BLOCK[subjectColor(subject)]}`}
    >
      {subjectLabel(subject, lang)}
    </span>
  );
}

/** A ranked result: the reasons this tutor fits, verified ones stamped. */
export function FitScene() {
  const { t } = useT();
  const r = t.results;
  const x = t.ex;
  const level = t.find.levels["struggling"]?.[0] ?? "";
  return (
    <Scene label={t.sp.fit.title}>
      <p className="mb-3 font-display text-lg font-black">{r.found(6)}</p>
      <div className="rounded-2xl border-2 border-ink bg-card p-4">
        <div className="flex items-center gap-3">
          <Initials name={x.tutors[0] ?? ""} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-black leading-tight">{x.tutors[0]}</p>
            <p className="text-sm text-muted-foreground">{x.area} · ₹1,800</p>
          </div>
          <SubjectTag subject="maths" />
        </div>
        <ul className="mt-4 space-y-2 text-sm font-semibold">
          <li className="flex gap-2">
            <Seal size="sm" className="mt-1" />
            {r.reasonSchool(5, x.school)}
          </li>
          <li className="flex gap-2">
            <Seal size="sm" className="mt-1" />
            {r.stays(16)}
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            {r.reasonLevel(level)}
          </li>
          <li className="flex gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {r.reasonNear(x.area)}
          </li>
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2" aria-hidden>
          <span className="flex min-h-11 items-center py-1 text-center leading-tight justify-center gap-1.5 rounded-xl border-2 border-ink bg-whatsapp text-sm font-bold text-whatsapp-foreground">
            <MessageCircle className="size-4" /> {r.whatsapp}
          </span>
          <span className="flex min-h-11 items-center py-1 text-center leading-tight justify-center gap-1.5 rounded-xl border-2 border-ink bg-accent text-sm font-bold text-accent-foreground">
            <Bookmark className="size-4 fill-current" /> {r.shortlisted}
          </span>
        </div>
      </div>
    </Scene>
  );
}

/** Verified numbers vs the tutor's own words, and a review from a paying parent. */
export function ProofScene() {
  const { t, locale } = useT();
  const r = t.results;
  const x = t.ex;
  return (
    <Scene label={t.sp.proof.title} tint="bg-sakura-soft">
      <div className="rounded-2xl border-2 border-ink bg-card p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-primary">
          <Seal size="sm" /> {r.verified}
        </p>
        <ul className="mt-2 space-y-1.5 font-semibold">
          <li>{r.reasonSchool(5, x.school)}</li>
          <li>{r.stays(16)}</li>
          <li>{r.cameBack(90)}</li>
        </ul>
        <p className="mt-4 border-t border-dashed border-ink/25 pt-3 text-sm text-muted-foreground">
          <span className="font-bold">{r.selfReported}:</span> {x.claim}
        </p>
      </div>
      <div className="mt-4 rotate-[0.6deg] rounded-2xl border-2 border-ink bg-card p-4 shadow-sticker motion-reduce:rotate-0">
        <div className="flex items-center justify-between gap-2">
          <span className="flex gap-0.5" role="img" aria-label={t.rv.stars(5)}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-4 fill-accent text-ink" strokeWidth={1.5} aria-hidden />
            ))}
          </span>
          <span className="text-xs font-semibold text-muted-foreground">
            {t.rv.parentLabel(
              new Date(2026, 7, 1).toLocaleDateString(locale, { month: "short", year: "numeric" }),
            )}
          </span>
        </div>
        <p className="mt-2 text-base leading-snug">{x.review}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["clear_explanations", "improved_marks"].map((k) => (
            <span
              key={k}
              className="rounded-full border-2 border-ink/20 bg-secondary px-2.5 py-0.5 text-xs font-bold"
            >
              {t.rv.tags[k]}
            </span>
          ))}
        </div>
      </div>
    </Scene>
  );
}

/** Up to three tutors side by side. */
export function CompareScene() {
  const { t } = useT();
  const r = t.results;
  const x = t.ex;
  const rows: [string, string[]][] = [
    [r.rows["fees"] ?? "", ["₹1,800", "₹2,200", "₹1,500"]],
    [r.rows["bestAt"] ?? "", x.bestAt],
    [r.rows["stays"] ?? "", [r.months(16), r.months(11), "–"]],
    [r.rows["cameBack"] ?? "", ["90%", "75%", "–"]],
    [r.rows["local"] ?? "", ["5", "2", "1"]],
  ];
  return (
    <Scene label={t.sp.compare.title} tint="bg-primary-soft">
      <p className="mb-3 font-display text-lg font-black">{r.compareTitle}</p>
      <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b-2 border-ink bg-primary text-primary-foreground">
              <th scope="col" className="p-1.5 sm:p-2">
                <span className="sr-only">{r.compareTitle}</span>
              </th>
              {x.tutors.map((n) => (
                <th key={n} scope="col" className="p-1.5 font-display font-black sm:p-2">
                  {n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, vals]) => (
              <tr key={label} className="border-b border-dashed border-ink/15 last:border-b-0">
                <th scope="row" className="p-2 font-semibold text-muted-foreground">
                  {label}
                </th>
                {vals.map((v, i) => (
                  <td
                    key={i}
                    className={`p-1.5 font-bold tabular-nums sm:p-2 ${i === 0 ? "bg-accent/25" : ""}`}
                  >
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Scene>
  );
}

/** The enquiry message WhatsApp opens with, ready to send. */
export function WhatsAppScene() {
  const { t, lang } = useT();
  const e = t.enq;
  const x = t.ex;
  const tutor = x.tutors[0] ?? "";
  const level = t.find.levels["struggling"]?.[0] ?? "";
  const msg = e.msg(tutor, [
    e.msgClass(t.find.classN(8)),
    e.msgSubject(subjectLabel("maths", lang)),
    e.msgLevel(level),
    e.msgPlace(x.school),
  ]);
  return (
    <Scene label={t.sp.whatsapp.title} tint="bg-matcha-soft">
      <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-card px-3 py-2">
        <Initials name={tutor} className="size-9" />
        <p className="font-display font-black">{tutor}</p>
        <MessageCircle className="ml-auto size-5 text-success" aria-hidden />
      </div>
      <div className="bg-grid mt-3 rounded-2xl border-2 border-ink bg-paper p-3">
        <WaBubble time="7:42 pm">{msg}</WaBubble>
      </div>
      <span
        className="mt-3 flex min-h-12 items-center py-1 text-center leading-tight justify-center gap-2 rounded-xl border-2 border-ink bg-whatsapp font-bold text-whatsapp-foreground shadow-sticker"
        aria-hidden
      >
        <MessageCircle className="size-5" /> {e.send}
      </span>
    </Scene>
  );
}

/** "Can't find the right tutor?": the request form, already sent. */
export function RequestScene() {
  const { t } = useT();
  const l = t.lead;
  const x = t.ex;
  return (
    <Scene label={t.sp.request.title} tint="bg-asagi-soft">
      <div className="rounded-2xl border-2 border-ink bg-card p-4">
        <p className="font-display text-lg font-black">{l.title}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <SubjectTag subject="maths" />
          <span className="rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold">
            {t.find.classN(8)}
          </span>
          <span className="rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold">
            {x.area}
          </span>
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="rounded-xl border-2 border-ink/25 px-3 py-2">
            <dt className="text-xs font-semibold text-muted-foreground">{l.name}</dt>
            <dd className="font-semibold">{x.parents[0]}</dd>
          </div>
          <div className="rounded-xl border-2 border-ink/25 px-3 py-2">
            <dt className="text-xs font-semibold text-muted-foreground">{l.note}</dt>
            <dd className="font-semibold">{x.note}</dd>
          </div>
        </dl>
      </div>
      <p className="mt-4 flex gap-2 rounded-2xl border-2 border-ink bg-success-soft p-3 text-sm font-semibold shadow-sticker">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
        {l.done}
      </p>
    </Scene>
  );
}

/** Area and school pages: who already teaches near you. */
export function NearScene() {
  const { t, lang } = useT();
  const x = t.ex;
  return (
    <Scene label={t.sp.near.title}>
      <div className="grid grid-cols-2 gap-2" aria-hidden>
        <span className="flex min-h-11 items-center py-1 text-center leading-tight justify-center gap-2 rounded-xl border-2 border-ink bg-accent font-bold text-accent-foreground shadow-sticker">
          <School className="size-4" /> {t.find.tabSchool}
        </span>
        <span className="flex min-h-11 items-center py-1 text-center leading-tight justify-center gap-2 rounded-xl border-2 border-ink bg-card font-bold shadow-sticker">
          <MapPin className="size-4" /> {t.find.tabSociety}
        </span>
      </div>
      <div className="mt-4 rounded-2xl border-2 border-ink bg-primary p-4 text-primary-foreground">
        <p className="text-xs font-semibold opacity-80">jukora.in/tutors/area/…</p>
        <p className="mt-1 font-display text-xl font-black leading-tight">
          {t.results.seoTitle(subjectLabel("maths", lang), t.find.classN(8), x.area)}
        </p>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {x.areas.map((a, i) => (
          <li
            key={a}
            className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-bold ${i === 0 ? "bg-yuzu-soft" : "bg-card"}`}
          >
            {a}
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** The same question in all three languages. */
export function LanguageScene() {
  const { t } = useT();
  const langs = ["en", "kn", "hi"] as const;
  const names = ["English", "ಕನ್ನಡ", "हिन्दी"];
  const tints = ["bg-card", "bg-yuzu-soft", "bg-matcha-soft"];
  return (
    <Scene label={t.sp.lang.title} tint="bg-primary" example={false}>
      <ul className="space-y-3">
        {t.sp.langSamples.map((s, i) => (
          <li
            key={i}
            lang={langs[i]}
            className={`rounded-2xl border-2 border-ink p-4 shadow-sticker ${tints[i]} ${["-rotate-1", "rotate-1", "-rotate-[0.5deg]"][i]} motion-reduce:rotate-0`}
          >
            <p className="text-xs font-bold text-muted-foreground">{names[i]}</p>
            <p className="mt-1 font-display text-lg font-black leading-snug">{s}</p>
          </li>
        ))}
      </ul>
    </Scene>
  );
}
