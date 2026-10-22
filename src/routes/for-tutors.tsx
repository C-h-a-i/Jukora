import { createFileRoute, Link } from "@tanstack/react-router";
import { PLAN_PRICE, SITE_URL } from "@/lib/config";
import { Check, GraduationCap, History, MessageCircle, School, Receipt, BellRing, Smartphone, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero.webp";
import { LegalFooter } from "@/components/LegalPage";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useT } from "@/lib/i18n";
import { fetchBillingEnabled, useBillingEnabled } from "@/lib/billing";

export const Route = createFileRoute("/for-tutors")({
  loader: async () => ({ billing: await fetchBillingEnabled() }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "FeeBook — Get tuition fees paid on time" },
      {
        name: "description",
        content: loaderData?.billing
          ? `FeeBook helps tuition teachers in India track fees and send polite WhatsApp reminders. ₹${PLAN_PRICE}/month, 7 days free.`
          : "FeeBook helps tuition teachers in India track fees, send polite WhatsApp reminders and get found by parents. Free for now.",
      },
      { property: "og:title", content: "FeeBook — Stop chasing fees. Get paid on time." },
      {
        property: "og:description",
        content: loaderData?.billing
          ? "Track tuition fees and send WhatsApp reminders and receipts in one tap. 7 days free."
          : "Track tuition fees and send WhatsApp reminders and receipts in one tap. Free for now.",
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/for-tutors` }],
  }),
  component: Landing,
});

const FEATURE_ICONS = [Receipt, BellRing, MessageCircle, Smartphone, History, Wallet];

function Landing() {
  const { t } = useT();
  const billing = useBillingEnabled(Route.useLoaderData().billing);
  const cta = billing ? t.startTrial : t.startFree;
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-5 py-4">
        <Link to="/" className="inline-flex min-h-11 items-center font-display text-xl font-bold text-primary">FeeBook</Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm"><Link to="/auth">{t.signIn}</Link></Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-12 pt-4 md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{t.heroTitle}</h1>
          <p className="text-lg text-muted-foreground">{t.heroSub}</p>
          <div className="space-y-2">
            <Button asChild size="lg" className="w-full sm:w-auto"><Link to="/auth">{cta}</Link></Button>
            <p className="text-sm text-muted-foreground">{billing ? t.trialNote : t.freeNote}</p>
          </div>
        </div>
        <img src={hero} alt={t.heroAlt} width={1024} height={1024} decoding="async" className="w-full rounded-3xl shadow-soft" />
      </section>

      <section className="bg-card py-12">
        <div className="mx-auto grid max-w-5xl gap-4 px-5 sm:grid-cols-3">
          {t.features.map(([title, desc], i) => {
            const Icon = FEATURE_ICONS[i] ?? Receipt;
            return (
              <div key={i} className="space-y-2 rounded-2xl bg-background p-5">
                <Icon className="size-6 text-primary" />
                <h3 className="font-bold">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-5 py-12 md:grid-cols-2">
        <div className="space-y-3 rounded-3xl border bg-card p-6">
          <GraduationCap className="size-8 text-primary" />
          <h2 className="text-2xl font-bold">{t.forTutors}</h2>
          <p className="text-muted-foreground">{t.forTutorsDesc}</p>
        </div>
        <div className="space-y-3 rounded-3xl border bg-card p-6">
          <School className="size-8 text-primary" />
          <h2 className="text-2xl font-bold">{t.forCentres}</h2>
          <p className="text-muted-foreground">{t.forCentresDesc}</p>
        </div>
      </section>

      <section className="px-5 pb-16">
        <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-hero p-8 text-center text-primary-foreground shadow-soft">
          <p className="text-sm uppercase tracking-widest opacity-80">{billing ? t.simplePricing : t.freePricingLabel}</p>
          {billing ? (
            <p className="font-display text-5xl font-extrabold">₹{PLAN_PRICE}<span className="text-lg font-semibold opacity-80">{t.perMonth}</span></p>
          ) : (
            <p className="font-display text-5xl font-extrabold">{t.freePriceWord}</p>
          )}
          <ul className="space-y-2 text-left">
            {(billing ? t.pricingPoints : t.freePoints).map((x) => (
              <li key={x} className="flex items-center gap-2"><Check className="size-5 text-accent" /> {x}</li>
            ))}
          </ul>
          <p className="rounded-xl bg-primary-foreground/10 p-3 text-sm">{billing ? t.valueLine : t.freeValueLine}</p>
          <Button asChild variant="accent" size="lg" className="w-full"><Link to="/auth">{cta}</Link></Button>
        </div>
      </section>

      <LegalFooter />
    </div>
  );
}
