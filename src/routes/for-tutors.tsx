import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo, Seal } from "@/components/Brand";
import { BellRing, MapPin, MessageCircle, Receipt, Smartphone, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegalFooter } from "@/components/LegalPage";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PLAN_PRICE, SITE_URL } from "@/lib/config";
import { DICT, useT, type Dict } from "@/lib/i18n";
import { AdVideo } from "@/components/AdVideo";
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

const RUN_ICONS = [Receipt, BellRing, MessageCircle, Smartphone, Wallet];

function ForTutors() {
  const { t } = useT();
  const F = t.ft;
  const billing = useBillingEnabled(Route.useLoaderData().billing);
  const cta = billing ? F.ctaPaid : F.cta;
  const note = billing ? F.ctaNotePaid(PLAN_PRICE) : F.ctaNote;

  return (
    <div className="min-h-screen overflow-x-hidden bg-washi">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm" className="h-11">
            <Link to="/auth">{t.signIn}</Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero: the promise on the left, the product (a tutor page getting an enquiry) on the right. */}
        <section className="relative mx-3 mb-10 grid max-w-6xl items-center gap-10 overflow-hidden rounded-[1.75rem] border-2 border-ink bg-accent bg-grid px-4 pb-16 pt-8 text-accent-foreground shadow-sticker-lg sm:mx-6 sm:px-8 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-12 xl:mx-auto">
          <span
            className="pointer-events-none absolute -bottom-10 -left-4 select-none font-display text-[12rem] font-black leading-none text-on-light/[0.07]"
            aria-hidden
          >
            塾
          </span>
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
          </div>
          <PhoneMock F={F} />
        </section>

        {/* The ad: what Jukora does for a tutor, in about 35 seconds. */}
        <section
          className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 md:pb-20"
          aria-labelledby="ad-video-title"
        >
          <h2
            id="ad-video-title"
            className="mb-6 max-w-2xl text-balance text-3xl font-extrabold sm:text-4xl"
          >
            {t.videoTutorsTitle}
          </h2>
          <AdVideo name="tutors" />
        </section>

        {/* How it works: a real sequence, so it's numbered. */}
        <section className="border-y-2 border-ink bg-matcha-soft">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
            <h2 className="max-w-2xl text-balance text-3xl font-extrabold sm:text-4xl">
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
                    <p className="text-muted-foreground">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Proof vs claims: the argument in one picture. */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="grid gap-10 md:grid-cols-[1fr_1.15fr] md:items-center">
            <div className="space-y-4">
              <h2 className="text-balance text-3xl font-extrabold sm:text-4xl">{F.proofTitle}</h2>
              <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">{F.proofSub}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <figure className="rounded-2xl border-2 border-dashed border-ink/40 bg-kuri-soft p-5 text-muted-foreground">
                <figcaption className="mb-3 text-sm font-semibold">{F.listingLabel}</figcaption>
                <ul className="space-y-2 text-[0.95rem]">
                  {F.listingLines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </figure>
              <figure className="relative washi-tape card-index rounded-2xl border-2 border-ink bg-card p-5 pl-8 shadow-sticker-lg">
                <figcaption className="mb-3 text-sm font-semibold text-primary">
                  {F.pageLabel}
                </figcaption>
                <ul className="space-y-3">
                  {F.mock.badges.map((b) => (
                    <li key={b} className="flex gap-2.5 text-[0.95rem] font-semibold leading-snug">
                      <Seal className="mt-0.5" />
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-dashed pt-3 text-sm text-muted-foreground">
                  {F.verified}
                </p>
              </figure>
            </div>
          </div>
        </section>

        {/* Fee tracking: included, and it feeds the proof above. */}
        <section className="border-y-2 border-ink bg-asagi-soft bg-grid">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-balance text-2xl font-extrabold sm:text-3xl">{F.runTitle}</h2>
              <p className="text-lg text-muted-foreground">{F.runSub}</p>
            </div>
            <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.slice(0, 5).map(([title, desc], i) => {
                const Icon = RUN_ICONS[i] ?? Receipt;
                return (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
          <h2 className="text-balance text-2xl font-extrabold sm:text-3xl">{F.faqTitle}</h2>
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
                    className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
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
          <div className="mx-auto max-w-6xl rounded-3xl border-2 border-ink bg-primary bg-seigaiha px-6 py-12 text-primary-foreground shadow-sticker-lg sm:px-12 md:flex md:items-center md:justify-between md:gap-10">
            <div className="space-y-2">
              <h2 className="text-balance text-3xl font-extrabold sm:text-4xl">{F.finalTitle}</h2>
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

/** A phone showing an example tutor page, with a parent's WhatsApp enquiry arriving. */
function PhoneMock({ F }: { F: Dict["ft"] }) {
  const m = F.mock;
  return (
    <figure className="relative mx-auto w-full max-w-[21rem] md:mr-0">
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
            <p className="text-sm leading-snug text-muted-foreground">{m.headline}</p>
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
        className="absolute -bottom-8 -left-3 max-w-[16rem] rounded-2xl rounded-bl-sm border-2 border-ink bg-card p-3 text-sm text-foreground shadow-sticker animate-in fade-in slide-in-from-bottom-3 fill-mode-both delay-700 duration-500 motion-reduce:animate-none sm:-left-10"
        role="note"
      >
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-success">
          <MessageCircle className="size-3.5" aria-hidden /> {m.bubbleFrom}
        </p>
        <p className="leading-snug">{m.bubble}</p>
      </div>
      <figcaption className="mt-12 text-center text-xs text-muted-foreground">
        {F.example}
      </figcaption>
    </figure>
  );
}
