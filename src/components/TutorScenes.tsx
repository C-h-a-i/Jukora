import { useEffect, useState } from "react";
import {
  BellRing,
  CheckCircle2,
  ClipboardPaste,
  Download,
  Eye,
  Inbox,
  MapPin,
  MessageCircle,
  Smartphone,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { Logo, Seal } from "@/components/Brand";
import { Initials, Scene, WaBubble } from "@/components/Showcase";
import { SITE_URL } from "@/lib/config";
import { receiptText, reminderText, rupees } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { PAY_PAGE } from "@/lib/lang";
import { subjectLabel } from "@/lib/subjects";
import { LINE_BLOCK, subjectColor } from "@/lib/subject-colors";

/**
 * Example scenes for For Tutors. Reminder and receipt text come from the same functions the app uses
 * to write them (src/lib/format.ts), in the visitor's language; only names and amounts are made up.
 */

const MONTH = "2026-10";
const TUTOR = "Asha Rao";

function Pill({
  children,
  className = "bg-card",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold ${className}`}
    >
      {children}
    </span>
  );
}

function SubjectTag({ subject }: { subject: string }) {
  const { lang } = useT();
  return <Pill className={LINE_BLOCK[subjectColor(subject)]}>{subjectLabel(subject, lang)}</Pill>;
}

/** A typical listing next to a Jukora page: claims vs proof. */
export function ProofPageScene() {
  const { t } = useT();
  const F = t.ft;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <figure className="rounded-2xl border-2 border-dashed border-ink/40 bg-kuri-soft p-5 text-muted-foreground">
        <figcaption className="mb-3 text-sm font-semibold">{F.listingLabel}</figcaption>
        <ul className="space-y-2 text-base">
          {F.listingLines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </figure>
      <figure className="card-index washi-tape relative rounded-2xl border-2 border-ink bg-card p-5 pl-8 shadow-sticker-lg">
        <span className="absolute -top-3 right-4 rotate-2 rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-sticker">
          {t.sp.example}
        </span>
        <figcaption className="mb-3 text-sm font-semibold text-primary">{F.pageLabel}</figcaption>
        <ul className="space-y-3">
          {/* Fee-record numbers get the seal; star ratings come from parents, so they get a star. */}
          {F.mock.badges.map((b, i) => (
            <li key={b} className="flex gap-2.5 text-base font-semibold leading-snug">
              {i === 2 ? (
                <Star
                  className="mt-0.5 size-5 shrink-0 fill-accent text-ink"
                  strokeWidth={1.5}
                  aria-hidden
                />
              ) : (
                <Seal className="mt-0.5" />
              )}
              {b}
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-dashed pt-3 text-sm text-muted-foreground">
          {F.verified}
        </p>
      </figure>
    </div>
  );
}

/** The A4 poster with a working QR code (it opens this page). */
export function PosterScene() {
  const { t } = useT();
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void import("qrcode").then((m) =>
      m.default
        .toDataURL(`${SITE_URL}/for-tutors`, {
          margin: 0,
          width: 240,
          color: { dark: "#141826", light: "#ffffff" },
        })
        .then((u) => live && setQr(u))
        .catch(() => {}),
    );
    return () => {
      live = false;
    };
  }, []);
  return (
    <Scene label={t.st.posters.title} tint="bg-yuzu-soft">
      <div className="mx-auto max-w-[17rem] -rotate-1 rounded-xl border-2 border-ink bg-card p-5 text-center shadow-sticker motion-reduce:rotate-0">
        <div className="flex justify-center">
          <Logo size="sm" />
        </div>
        <p className="mt-4 font-display text-2xl font-black leading-tight">{TUTOR}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t.ft.mock.headline}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <SubjectTag subject="maths" />
          <SubjectTag subject="science" />
        </div>
        <div className="mx-auto mt-4 grid size-32 place-items-center rounded-lg border-2 border-ink bg-card p-2">
          {qr ? (
            <img src={qr} alt="" width={112} height={112} className="size-28" />
          ) : (
            <span className="size-28 rounded bg-secondary" aria-hidden />
          )}
        </div>
        <p className="mt-3 text-xs font-semibold leading-snug">{t.pf.posterScan}</p>
      </div>
      <div className="mt-4 flex justify-center gap-2" aria-hidden>
        {[t.pf.posterA4, t.pf.posterSquare].map((l) => (
          <span
            key={l}
            className="flex min-h-10 items-center py-1 text-center leading-tight gap-1.5 rounded-full border-2 border-ink bg-card px-3 text-sm font-bold shadow-sticker"
          >
            <Download className="size-4" /> {l}
          </span>
        ))}
      </div>
    </Scene>
  );
}

/** The enquiries inbox, with this week's page views on top. */
export function InboxScene() {
  const { t, lang } = useT();
  const e = t.enq;
  const x = t.ex;
  const rows = [
    {
      who: x.parents[0] ?? "",
      cls: t.find.classN(8),
      subj: "maths",
      status: "new",
      tone: "bg-accent",
      ago: 0,
    },
    {
      who: x.parents[1] ?? "",
      cls: t.find.classN(10),
      subj: "science",
      status: "demo",
      tone: "bg-asagi-block",
      ago: 2,
    },
    {
      who: x.parents[2] ?? "",
      cls: t.find.classN(6),
      subj: "english",
      status: "joined",
      tone: "bg-matcha-block",
      ago: 5,
    },
  ];
  return (
    <Scene label={t.st.inbox.title}>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border-2 border-ink bg-primary-soft p-3">
          <Eye className="size-4 text-primary" aria-hidden />
          <p className="mt-1 text-sm font-semibold leading-snug">
            <span className="font-display text-2xl font-black tabular-nums">42</span> {t.gh.views7}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-ink bg-yuzu-soft p-3">
          <Inbox className="size-4 text-primary" aria-hidden />
          <p className="mt-1 text-sm font-semibold leading-snug">{t.gh.newEnquiries(1)}</p>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <li key={r.who} className="rounded-2xl border-2 border-ink bg-card p-3">
            <div className="flex items-center gap-2.5">
              <Initials name={r.who} className="size-9" />
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-tight">{r.who}</p>
                <p className="text-xs text-muted-foreground">
                  {r.cls} · {subjectLabel(r.subj, lang)} · {e.ago(r.ago)}
                </p>
              </div>
              <Pill className={`${r.tone} text-on-light`}>{e.statuses[r.status]}</Pill>
            </div>
            {r.status === "new" && (
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-sm font-bold" aria-hidden>
                <span className="flex min-h-10 items-center py-1 text-center leading-tight justify-center gap-1.5 rounded-xl border-2 border-ink bg-whatsapp text-whatsapp-foreground">
                  <MessageCircle className="size-4" /> {e.whatsapp}
                </span>
                <span className="flex min-h-10 items-center py-1 text-center leading-tight justify-center gap-1.5 rounded-xl border-2 border-ink bg-card">
                  <UserPlus className="size-4" /> {e.addStudent}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** Parents' tutor requests that match this tutor. */
export function LeadsScene() {
  const { t, lang } = useT();
  const l = t.lead;
  const x = t.ex;
  const leads = [
    { who: x.parents[0] ?? "", cls: t.find.classN(8), subj: "maths", up: "₹2,000", local: true },
    { who: x.parents[1] ?? "", cls: t.find.classN(9), subj: "science", up: "₹2,500", local: false },
  ];
  return (
    <Scene label={t.st.leads.title} tint="bg-asagi-soft">
      <p className="font-display text-lg font-black leading-snug">{l.tutorTitle(2)}</p>
      <p className="mt-1 text-sm text-muted-foreground">{l.tutorHelp}</p>
      <ul className="mt-3 space-y-3">
        {leads.map((d, i) => (
          <li
            key={d.who}
            className={`rounded-2xl border-2 border-ink bg-card p-3 shadow-sticker ${i === 0 ? "-rotate-[0.6deg]" : "rotate-[0.6deg]"} motion-reduce:rotate-0`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold">{d.who}</p>
              {d.local && (
                <Pill className="bg-yuzu-soft">
                  <MapPin className="mr-1 size-3" aria-hidden /> {l.local}
                </Pill>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {d.cls} · {subjectLabel(d.subj, lang)} · {l.upTo(d.up)}
            </p>
            <span
              className="mt-2.5 flex min-h-10 items-center py-1 text-center leading-tight justify-center gap-1.5 rounded-xl border-2 border-ink bg-whatsapp text-sm font-bold text-whatsapp-foreground"
              aria-hidden
            >
              <MessageCircle className="size-4" /> {l.message}
            </span>
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** The month's fees: expected, collected, pending, and each student's status. */
export function FeesScene() {
  const { t } = useT();
  const x = t.ex;
  const rows: { name: string; amt: number; status: "paid" | "partial" | "unpaid" }[] = [
    { name: x.students[0] ?? "", amt: 2000, status: "paid" },
    { name: x.students[1] ?? "", amt: 1800, status: "partial" },
    { name: x.students[2] ?? "", amt: 2000, status: "unpaid" },
    { name: x.students[3] ?? "", amt: 1500, status: "paid" },
  ];
  const tone = { paid: "bg-matcha-block", partial: "bg-yuzu-block", unpaid: "bg-sakura-block" };
  const collected = 12500;
  const expected = 18000;
  return (
    <Scene label={t.st.fees.title}>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          [t.expected, expected, "bg-card"],
          [t.collected, collected, "bg-success-soft"],
          [t.pending, expected - collected, "bg-warning-soft"],
        ].map(([label, n, bg]) => (
          <div key={label as string} className={`rounded-2xl border-2 border-ink p-2.5 ${bg}`}>
            <p className="text-xs font-semibold text-muted-foreground">{label as string}</p>
            <p className="font-display text-base font-black tabular-nums sm:text-lg">
              {rupees(n as number)}
            </p>
          </div>
        ))}
      </div>
      <div
        className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-card"
        role="img"
        aria-label={`${t.collected} ${rupees(collected)} / ${rupees(expected)}`}
      >
        <div
          className="h-full bg-matcha-block"
          style={{ width: `${(collected / expected) * 100}%` }}
        />
      </div>
      <ul className="mt-3 divide-y divide-dashed divide-ink/15 rounded-2xl border-2 border-ink bg-card px-3">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3 py-2.5">
            <Initials name={r.name} className="size-8 text-xs" />
            <p className="flex-1 font-bold">{r.name}</p>
            <p className="text-sm font-semibold tabular-nums">{rupees(r.amt)}</p>
            <Pill className={`${tone[r.status]} w-20 justify-center text-on-light`}>
              {t.status[r.status]}
            </Pill>
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** The real reminder text, with older dues and the pay link, ready to send. */
export function RemindScene() {
  const { t, lang } = useT();
  const x = t.ex;
  const msg = reminderText({
    parent: x.parents[0] ?? "",
    student: x.students[2] ?? "",
    amount: 2000,
    month: MONTH,
    tutor: TUTOR,
    arrears: 2000,
    payLink: `${SITE_URL}/p/…`,
    lang,
  });
  return (
    <Scene label={t.st.remind.title} tint="bg-matcha-soft">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-lg font-black">{t.remindAllTitle}</p>
        <Pill className="bg-card tabular-nums">1 / 3</Pill>
      </div>
      <div className="bg-grid mt-3 rounded-2xl border-2 border-ink bg-paper p-3">
        <WaBubble time="9:05 am">{msg}</WaBubble>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2" aria-hidden>
        <span className="flex min-h-12 items-center py-1 text-center leading-tight justify-center gap-2 rounded-xl border-2 border-ink bg-whatsapp px-3 text-sm font-bold text-whatsapp-foreground shadow-sticker">
          <BellRing className="size-4" /> {t.sendNext}
        </span>
        <span className="flex min-h-12 items-center py-1 text-center leading-tight rounded-xl border-2 border-ink bg-card px-4 text-sm font-bold">
          {t.skip}
        </span>
      </div>
    </Scene>
  );
}

/** What the parent sees after tapping the pay link. */
export function UpiScene() {
  const { t, lang } = useT();
  const p = PAY_PAGE[lang];
  return (
    <Scene label={t.st.upi.title} tint="bg-primary">
      <div className="mx-auto max-w-[18rem] rounded-[2rem] border-[8px] border-ink bg-background p-5 text-center text-foreground">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-foreground/15" aria-hidden />
        <p className="text-sm text-muted-foreground">{p.feeFor}</p>
        <p className="mt-2 font-display text-2xl font-black">{TUTOR}</p>
        <p className="mt-3 font-display text-4xl font-black tabular-nums">{rupees(4000)}</p>
        <span
          className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-primary px-3 text-sm font-bold text-primary-foreground shadow-sticker"
          aria-hidden
        >
          <Smartphone className="size-4" /> {p.payWith(rupees(4000))}
        </span>
        <p className="mt-3 text-xs text-muted-foreground">{p.orPayTo}</p>
        <p className="mt-1 rounded-lg border-2 border-dashed border-ink/30 px-2 py-1.5 font-mono text-sm">
          asharao@okhdfc
        </p>
      </div>
    </Scene>
  );
}

/** The WhatsApp receipt, as the app writes it. */
export function ReceiptScene() {
  const { t, lang } = useT();
  const x = t.ex;
  const text = receiptText({
    student: x.students[0] ?? "",
    month: MONTH,
    months: ["2026-09", MONTH],
    amount: 4000,
    date: "2026-10-05",
    mode: "upi",
    tutor: TUTOR,
    balance: 0,
    lang,
  });
  // WhatsApp shows *Fee Receipt* in bold.
  const [title = "", ...body] = text.split("\n");
  return (
    <Scene label={t.st.receipt.title} tint="bg-yuzu-soft">
      <div className="bg-grid rounded-2xl border-2 border-ink bg-paper p-3">
        <WaBubble time="6:18 pm">
          <strong>{title.replace(/\*/g, "")}</strong>
          {"\n" + body.join("\n")}
        </WaBubble>
      </div>
    </Scene>
  );
}

/** Pasting a list from a spreadsheet: the rows Jukora reads from it. */
export function StudentsScene() {
  const { t } = useT();
  const x = t.ex;
  const lines = x.pasted.split("\n").map((l) => l.split(",").map((c) => c.trim()));
  return (
    <Scene label={t.st.students.title}>
      <p className="flex items-center gap-2 font-display text-lg font-black">
        <ClipboardPaste className="size-5 text-primary" aria-hidden /> {t.importTitle}
      </p>
      <pre className="mt-3 overflow-x-auto rounded-2xl border-2 border-dashed border-ink/40 bg-secondary p-3 font-mono text-xs leading-relaxed">
        {x.pasted}
      </pre>
      <ul className="mt-3 divide-y divide-dashed divide-ink/15 rounded-2xl border-2 border-ink bg-card px-3">
        {lines.map(([name = "", , fee = "0"]) => (
          <li key={name} className="flex items-center gap-3 py-2">
            <Initials name={name} className="size-8 text-xs" />
            <p className="flex-1 font-bold">{name}</p>
            <p className="text-sm font-semibold tabular-nums">{rupees(Number(fee))}</p>
            <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** Pending fees, batch by batch. */
export function BatchesScene() {
  const { t } = useT();
  const x = t.ex;
  const batches = [
    { name: x.batches[0] ?? "", students: 14, pending: 6000 },
    { name: x.batches[1] ?? "", students: 9, pending: 1800 },
  ];
  return (
    <Scene label={t.st.batches.title} tint="bg-sakura-soft">
      <div className="flex flex-wrap gap-2" aria-hidden>
        <Pill className="bg-primary text-primary-foreground">{t.allBatches}</Pill>
        {batches.map((b) => (
          <Pill key={b.name}>{b.name}</Pill>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {batches.map((b) => (
          <li
            key={b.name}
            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-card p-3"
          >
            <div>
              <p className="font-bold">{b.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" aria-label={t.students} /> {b.students}
              </p>
            </div>
            <p className="text-right text-sm">
              <span className="block text-xs text-muted-foreground">{t.pending}</span>
              <span className="font-display text-lg font-black tabular-nums">
                {rupees(b.pending)}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </Scene>
  );
}

/** The review invite the tutor sends, and the review with the tutor's reply. */
export function ReviewsScene() {
  const { t, locale } = useT();
  const x = t.ex;
  const rv = t.rv;
  return (
    <Scene label={t.st.reviews.title} tint="bg-matcha-soft">
      <div className="bg-grid rounded-2xl border-2 border-ink bg-paper p-3">
        <WaBubble time="8:10 pm">
          {rv.inviteMsg(x.parents[0] ?? "", TUTOR, `${SITE_URL}/r/…`)}
        </WaBubble>
      </div>
      <div className="mt-3 rounded-2xl border-2 border-ink bg-card p-4 shadow-sticker">
        <div className="flex items-center justify-between gap-2">
          <span className="flex gap-0.5" role="img" aria-label={rv.stars(5)}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-4 fill-accent text-ink" strokeWidth={1.5} aria-hidden />
            ))}
          </span>
          <span className="text-xs font-semibold text-muted-foreground">
            {rv.parentLabel(
              new Date(2026, 9, 1).toLocaleDateString(locale, { month: "short", year: "numeric" }),
            )}
          </span>
        </div>
        <p className="mt-2 text-base leading-snug">{x.review}</p>
        <div className="mt-3 rounded-xl bg-secondary p-2.5 text-sm">
          <p className="text-xs font-bold text-primary">{rv.tutorReply}</p>
          <p className="mt-0.5">{x.reply}</p>
        </div>
      </div>
    </Scene>
  );
}

/** The monthly summary's three numbers. */
export function SummaryScene() {
  const { t, locale } = useT();
  const month = new Date(2026, 9, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const items: [string, string][] = [
    [t.totalCollected, rupees(42000)],
    [t.remindersSent, "18"],
    [t.collectedAfterReminders, rupees(15500)],
  ];
  return (
    <Scene label={t.st.summary.title}>
      <p className="font-display text-lg font-black">{t.summaryTitle}</p>
      <p className="text-sm text-muted-foreground">{month}</p>
      <dl className="mt-3 divide-y divide-dashed divide-ink/15 rounded-2xl border-2 border-ink bg-card px-4">
        {items.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-3">
            <dt className="text-sm font-semibold text-muted-foreground">{k}</dt>
            <dd className="font-display text-xl font-black tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </Scene>
  );
}

/** Jukora on a phone's home screen, in three languages. */
export function PhoneScene() {
  const { t } = useT();
  return (
    <Scene label={t.st.phone.title} tint="bg-asagi-soft" example={false}>
      <div className="flex items-center gap-4">
        <img
          src="/icon-192.png"
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-2xl border-2 border-ink shadow-sticker"
          loading="lazy"
        />
        <p className="text-sm">
          <span className="font-bold">{t.installCard[0]}</span>
          {t.installCard[1]}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
        {["English", "ಕನ್ನಡ", "हिन्दी"].map((l, i) => (
          <span
            key={l}
            className={`flex min-h-10 items-center py-1 text-center leading-tight rounded-full border-2 border-ink px-4 font-bold shadow-sticker ${i === 0 ? "bg-primary text-primary-foreground" : "bg-card"}`}
          >
            {l}
          </span>
        ))}
      </div>
    </Scene>
  );
}
