import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo, Seal } from "@/components/Brand";
import {
  BadgeCheck,
  BellRing,
  Check,
  CalendarCheck,
  ClipboardPaste,
  Inbox,
  Languages,
  MapPin,
  Megaphone,
  MessageCircle,
  QrCode,
  Receipt,
  Smartphone,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LegalFooter } from "@/components/LegalPage";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PLAN_PRICE, SITE_URL } from "@/lib/config";
import { DICT, useT, type Dict } from "@/lib/i18n";
import { AdVideo } from "@/components/AdVideo";
import { AlsoList, Chapter, Contents } from "@/components/Showcase";
import {
  BatchesScene,
  FeesScene,
  InboxScene,
  LeadsScene,
  PhoneScene,
  PosterScene,
  ProofPageScene,
  ReceiptScene,
  RemindScene,
  ReviewsScene,
  StudentsScene,
  SummaryScene,
  UpiScene,
} from "@/components/TutorScenes";
import { fetchBillingEnabledQuick, useBillingEnabled } from "@/lib/billing";

// jukora.in/for-tutors: why a tutor should sign up. The pitch is visibility (a page parents trust,
// found in search, enquiries on WhatsApp). Fee tracking is a supporting feature that also earns the proof.
export const Route = createFileRoute("/for-tutors")({
  loader: async () => ({ billing: await fetchBillingEnabledQuick() }),
  head: () => {
    const F = DICT.en.ft;
    return {
      meta: [
        { title: F.metaTitle },
        { name: "description", content: F.metaDesc },
        { property: "og:title", content: F.metaTitle },
        { property: "og:description", content: F.metaDesc },
        { property: "og:url", content: `${SITE_URL}/for-tutors` },
      ],
      links: [{ rel: "canonical", href: `${SITE_URL}/for-tutors` }],
    };
  },
  component: ForTutors,
});

function ForTutors() {
  const { t } = useT();
  const F = t.ft;
  const S = t.st;
  const billing = useBillingEnabled(Route.useLoaderData().billing);
  const cta = billing ? F.ctaPaid : F.cta;
  const note = billing ? F.ctaNotePaid(PLAN_PRICE) : F.ctaNote;

  return (
    <div className="min-h-screen overflow-x-hidden bg-washi">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-3 py-3 sm:gap-2 sm:px-6">
        {/* A slightly smaller logo on phones leaves room for "Sign in" in Kannada and Hindi. */}
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center [&_svg]:h-7 sm:[&_svg]:h-8"
        >
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm" className="h-11 px-1.5 sm:px-3">
            <Link to="/auth">{t.signIn}</Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero: the promise on the left, the product (a tutor page getting an enquiry) on the right. */}
        <section className="relative mx-3 mb-10 grid max-w-6xl items-center gap-10 overflow-hidden rounded-[1.75rem] border-2 border-ink bg-yuzu-hero bg-grid px-4 pb-16 [--ink-line:oklch(0.2_0.03_270/0.1)] pt-8 text-accent-foreground shadow-sticker-lg sm:mx-6 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-12 xl:mx-auto">
          <div className="space-y-6">
            <h1 className="text-balance font-display text-[2.6rem] font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl [&:lang(hi)]:leading-[1.25] [&:lang(kn)]:leading-[1.35] [&:lang(kn)]:tracking-normal">
              {billing ? F.heroTitlePaid : F.heroTitle}
            </h1>
            <p className="max-w-xl text-pretty text-lg font-medium leading-relaxed text-on-light">
              {F.heroSub}
            </p>
            <div className="space-y-2.5">
              <Button asChild size="lg" className="h-13 w-full px-7 text-base sm:w-auto">
                <Link to="/auth">{cta}</Link>
              </Button>
              <p className="text-sm font-medium text-on-light">{note}</p>
            </div>
            {/* The worries tutors have before signing up, answered next to the button, not in the FAQ. */}
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-on-light">
              {S.reassure.map((r) => (
                <li key={r} className="flex items-center gap-1.5">
                  <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <PhoneMock F={F} />
        </section>

        <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 md:pb-20">
          <Contents
            title={S.contentsTitle}
            sub={S.contentsSub}
            groups={[
              {
                title: S.get.title,
                dye: "bg-yuzu-block",
                items: [
                  { id: "page", label: S.page.nav, icon: BadgeCheck },
                  { id: "posters", label: S.posters.nav, icon: QrCode },
                  { id: "inbox", label: S.inbox.nav, icon: Inbox },
                  { id: "leads", label: S.leads.nav, icon: Megaphone },
                ],
              },
              {
                title: S.paid.title,
                dye: "bg-asagi-block",
                items: [
                  { id: "fees", label: S.fees.nav, icon: Wallet },
                  { id: "remind", label: S.remind.nav, icon: BellRing },
                  { id: "upi", label: S.upi.nav, icon: Smartphone },
                  { id: "receipt", label: S.receipt.nav, icon: Receipt },
                ],
              },
              {
                title: S.run.title,
                dye: "bg-matcha-block",
                items: [
                  { id: "students", label: S.students.nav, icon: ClipboardPaste },
                  { id: "batches", label: S.batches.nav, icon: Users },
                  { id: "reviews", label: S.reviews.nav, icon: Star },
                  { id: "summary", label: S.summary.nav, icon: CalendarCheck },
                  { id: "phone", label: S.phone.nav, icon: Languages },
                ],
              },
            ]}
          />
        </div>

        {/* The ad: what Jukora does for a tutor, in about 35 seconds. */}
        <section
          className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 md:pb-20"
          aria-labelledby="ad-video-title"
        >
          <h2
            id="ad-video-title"
            className="mb-6 max-w-2xl text-balance text-3xl font-black sm:text-4xl"
          >
            {t.videoTutorsTitle}
          </h2>
          <div className="mx-auto max-w-5xl">
            <AdVideo name="tutors" />
          </div>
        </section>

        {/* How it works: a real sequence, so it's numbered. */}
        <section className="border-y-2 border-ink bg-matcha-soft">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
            <h2 className="max-w-2xl text-balance text-3xl font-black sm:text-4xl">
              {F.stepsTitle}
            </h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {F.steps.map(([title, desc], i) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-2xl border-2 border-ink bg-card p-5 shadow-sticker md:block md:space-y-3"
                >
                  <span className="numeral-outline w-12 shrink-0 text-6xl" aria-hidden>
                    {i + 1}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="text-pretty text-muted-foreground">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The features, in three chapters of the notebook. */}
        <Part
          title={S.get.title}
          sub={S.get.sub}
          tint="bg-washi"
          dye="bg-yuzu-block"
          cta={<PartCta cta={cta} note={note} />}
        >
          <Chapter
            id="page"
            level={3}
            title={F.proofTitle}
            sub={F.proofSub}
            points={S.page.points}
            scene={<ProofPageScene />}
          />
          <Chapter id="inbox" level={3} {...S.inbox} scene={<InboxScene />} flip />
          {/* The lighter features of each part sit side by side; on phones they show as text only. */}
          <AlsoList label={S.also} className="md:grid-cols-2">
            <Chapter
              id="posters"
              level={3}
              compact
              icon={QrCode}
              {...S.posters}
              scene={<PosterScene />}
            />
            <Chapter
              id="leads"
              level={3}
              compact
              icon={Megaphone}
              {...S.leads}
              scene={<LeadsScene />}
            />
          </AlsoList>
        </Part>
        <Part
          title={S.paid.title}
          sub={S.paid.sub}
          tint="bg-asagi-soft bg-grid"
          dye="bg-asagi-block"
          cta={<PartCta cta={cta} note={S.notePaid} />}
        >
          <Chapter id="fees" level={3} {...S.fees} scene={<FeesScene />} />
          <Chapter id="remind" level={3} {...S.remind} scene={<RemindScene />} flip spread />
          <AlsoList label={S.also} className="md:grid-cols-2">
            <Chapter id="upi" level={3} compact icon={Smartphone} {...S.upi} scene={<UpiScene />} />
            <Chapter
              id="receipt"
              level={3}
              compact
              icon={Receipt}
              {...S.receipt}
              scene={<ReceiptScene />}
            />
          </AlsoList>
        </Part>
        <Part
          title={S.run.title}
          sub={S.run.sub}
          tint="bg-washi"
          dye="bg-matcha-block"
          cta={<PartCta cta={cta} note={billing ? note : S.noteRun} />}
        >
          <Chapter id="students" level={3} {...S.students} scene={<StudentsScene />} />
          <Chapter id="reviews" level={3} {...S.reviews} scene={<ReviewsScene />} flip />
          <AlsoList label={S.also} className="md:grid-cols-2 lg:grid-cols-3">
            <Chapter
              id="batches"
              level={3}
              compact
              icon={Users}
              title={S.batches.title}
              sub={t.forCentresDesc}
              scene={<BatchesScene />}
            />
            <Chapter
              id="summary"
              level={3}
              compact
              icon={CalendarCheck}
              {...S.summary}
              scene={<SummaryScene />}
            />
            <Chapter
              id="phone"
              level={3}
              compact
              icon={Languages}
              {...S.phone}
              scene={<PhoneScene />}
            />
          </AlsoList>
        </Part>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
          <h2 className="text-balance text-2xl font-black sm:text-3xl">{F.faqTitle}</h2>
          <div className="mt-6">
            {[
              [F.faqFreeQ, billing ? F.faqPaidA(PLAN_PRICE) : F.faqFreeA] as [string, string],
              ...F.faq,
            ].map(([q, a]) => (
              <details
                key={q}
                className="group mb-3 rounded-2xl border-2 border-ink bg-card px-4 shadow-sticker"
              >
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span
                    className="text-xl leading-none text-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <p className="pb-4 pr-8 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final call */}
        <section className="px-4 pb-16 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-3xl border-2 border-ink bg-primary bg-seigaiha px-6 py-12 text-primary-foreground dark:bg-ai-block dark:text-foreground shadow-sticker-lg sm:px-12 md:flex md:items-center md:justify-between md:gap-10">
            <div className="space-y-2">
              <h2 className="text-balance text-3xl font-black sm:text-4xl">{F.finalTitle}</h2>
              <p className="text-lg opacity-90">{F.finalSub}</p>
            </div>
            <Button
              asChild
              size="lg"
              variant="accent"
              className="mt-6 h-13 w-full shrink-0 px-7 text-base sm:w-auto md:mt-0"
            >
              <Link to="/auth">{cta}</Link>
            </Button>
          </div>
        </section>
      </main>

      <LegalFooter />
    </div>
  );
}

/** A band of the notebook: one group of features under a big heading. */
function Part({
  title,
  sub,
  tint,
  dye,
  cta,
  children,
}: {
  title: string;
  sub: string;
  tint: string;
  /** The part's line colour, the same tab as its group on the contents page. */
  dye: string;
  /** Closes the part, so a tutor convinced halfway down has somewhere to tap. */
  cta: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`border-b-2 border-ink ${tint}`} aria-label={title}>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        {/* A notebook divider page: big dye tab, big title, clearly above the chapters. */}
        <div className="max-w-2xl">
          <span
            className={`mb-5 block h-4 w-20 rounded-full border-2 border-ink ${dye}`}
            aria-hidden
          />
          <h2 className="text-balance text-4xl font-black leading-[1.05] sm:text-6xl [&:lang(hi)]:leading-tight [&:lang(kn)]:leading-tight">
            {title}
          </h2>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">{sub}</p>
        </div>
        <div className="mt-14 space-y-20 md:mt-20 md:space-y-28">{children}</div>
        {cta}
      </div>
    </section>
  );
}

/** The sign-up button that closes each part. */
function PartCta({ cta, note }: { cta: string; note: string }) {
  return (
    <div className="mt-16 flex flex-col items-center gap-2 text-center md:mt-20">
      <Button asChild size="lg" variant="accent" className="h-13 w-full px-7 text-base sm:w-auto">
        <Link to="/auth">{cta}</Link>
      </Button>
      <p className="text-sm font-medium text-muted-foreground">{note}</p>
    </div>
  );
}

/** A phone showing an example tutor page, with a parent's WhatsApp enquiry arriving. */
function PhoneMock({ F }: { F: Dict["ft"] }) {
  const m = F.mock;
  return (
    <figure className="relative mx-auto mb-20 w-full max-w-[21rem] md:mr-0">
      {/* Asha Rao and her numbers are made up; the sticker says so where the eye lands. */}
      <span className="absolute -top-3 right-6 z-10 rotate-2 rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-sticker">
        {F.example}
      </span>
      <div className="rounded-[2.4rem] border-[10px] border-ink bg-background p-4 pt-6 text-foreground shadow-sticker-lg">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-foreground/15" aria-hidden />
        <div className="flex items-center gap-3">
          <div
            className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft font-display text-xl font-bold text-primary"
            aria-hidden
          >
            AR
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold leading-tight">{m.name}</p>
            <p className="text-balance text-sm leading-snug text-muted-foreground">{m.headline}</p>
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-4" aria-hidden /> {m.area}
          </span>
          <span>{m.fee}</span>
        </p>
        <ul className="mt-4 space-y-2">
          {m.badges.map((b, i) => (
            <li
              key={b}
              className="flex gap-2 rounded-xl border border-seal/20 bg-seal/[0.05] px-3 py-2 text-sm font-semibold leading-snug text-foreground"
            >
              {i === 2 ? (
                <Star
                  className="mt-0.5 size-4 shrink-0 fill-accent text-accent-foreground"
                  aria-hidden
                />
              ) : (
                <Seal size="sm" className="mt-1" />
              )}
              {b}
            </li>
          ))}
        </ul>
        <div
          className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp text-sm font-semibold text-whatsapp-foreground"
          aria-hidden
        >
          <MessageCircle className="size-4" /> {m.enquire}
        </div>
      </div>
      {/* The one moment of motion: the enquiry arrives (shown straight away with reduced motion). */}
      <div
        className="absolute -bottom-24 -left-3 max-w-[16rem] rounded-2xl rounded-bl-sm border-2 border-ink bg-card p-3 text-sm text-foreground shadow-sticker animate-in fade-in slide-in-from-bottom-3 fill-mode-both delay-700 duration-500 motion-reduce:animate-none sm:-left-10"
        role="note"
      >
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-success">
          <MessageCircle className="size-3.5" aria-hidden /> {m.bubbleFrom}
        </p>
        <p className="leading-snug">{m.bubble}</p>
      </div>
      <figcaption className="sr-only">{F.example}</figcaption>
    </figure>
  );
}
