import { createFileRoute, Link } from "@tanstack/react-router";
import { PLAN_PRICE } from "@/lib/config";
import { Check, GraduationCap, History, MessageCircle, School, Receipt, BellRing, Smartphone, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero.jpg";
import { LegalFooter } from "@/components/LegalPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FeeBook — Get tuition fees paid on time" },
      { name: "description", content: `FeeBook helps tuition teachers in India track fees and send polite WhatsApp reminders. ₹${PLAN_PRICE}/month, 7 days free.` },
      { property: "og:title", content: "FeeBook — Stop chasing fees. Get paid on time." },
      { property: "og:description", content: "Track tuition fees and send WhatsApp reminders and receipts in one tap. 7 days free." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <span className="font-display text-xl font-bold text-primary">FeeBook</span>
        <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
      </header>

      <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-12 pt-4 md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Stop chasing fees. Get paid on time.</h1>
          <p className="text-lg text-muted-foreground">
            FeeBook keeps track of who has paid and who hasn't. Send a polite WhatsApp reminder with a UPI pay link, and parents pay in one tap.
          </p>
          <div className="space-y-2">
            <Button asChild size="lg" className="w-full sm:w-auto"><Link to="/auth">Start free trial</Link></Button>
            <p className="text-sm text-muted-foreground">7 days free · No card needed</p>
          </div>
        </div>
        <img src={hero} alt="Tutor checking fees on her phone" width={1024} height={1024} className="w-full rounded-3xl shadow-soft" />
      </section>

      <section className="bg-card py-12">
        <div className="mx-auto grid max-w-5xl gap-4 px-5 sm:grid-cols-3">
          {[
            { icon: Receipt, t: "Know who owes what", d: "See expected, collected and pending fees for the month." },
            { icon: BellRing, t: "Remind politely", d: "Pre-written WhatsApp reminders. Tap through all pending in a minute." },
            { icon: MessageCircle, t: "Send receipts", d: "Neat WhatsApp receipt the moment a parent pays." },
            { icon: Smartphone, t: "Parents pay in one tap", d: "Every reminder has a UPI link with the exact amount filled in." },
            { icon: History, t: "Nothing slips through", d: "Unpaid earlier months are added to reminders automatically." },
            { icon: Wallet, t: "Your money, directly", d: "Parents pay straight to your UPI ID. FeeBook never touches it." },
          ].map((f) => (
            <div key={f.t} className="space-y-2 rounded-2xl bg-background p-5">
              <f.icon className="size-6 text-primary" />
              <h3 className="font-bold">{f.t}</h3>
              <p className="text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-5 py-12 md:grid-cols-2">
        <div className="space-y-3 rounded-3xl border bg-card p-6">
          <GraduationCap className="size-8 text-primary" />
          <h2 className="text-2xl font-bold">For home tutors</h2>
          <p className="text-muted-foreground">Teaching a handful of students, each with a different fee? Add them directly — no batches, no fuss. Partial payments are fine too.</p>
        </div>
        <div className="space-y-3 rounded-3xl border bg-card p-6">
          <School className="size-8 text-primary" />
          <h2 className="text-2xl font-bold">For tuition centres</h2>
          <p className="text-muted-foreground">Group students into batches and see pending fees batch by batch. Remind every pending parent quickly.</p>
        </div>
      </section>

      <section className="px-5 pb-16">
        <div className="mx-auto max-w-md space-y-5 rounded-3xl bg-hero p-8 text-center text-primary-foreground shadow-soft">
          <p className="text-sm uppercase tracking-widest opacity-80">Simple pricing</p>
          <p className="font-display text-5xl font-extrabold">₹{PLAN_PRICE}<span className="text-lg font-semibold opacity-80">/month</span></p>
          <ul className="space-y-2 text-left">
            {["First 7 days free", "No card needed to start", "Cancel anytime"].map((x) => (
              <li key={x} className="flex items-center gap-2"><Check className="size-5 text-accent" /> {x}</li>
            ))}
          </ul>
          <p className="rounded-xl bg-primary-foreground/10 p-3 text-sm">Recover just one late fee and FeeBook pays for itself for months.</p>
          <Button asChild variant="accent" size="lg" className="w-full"><Link to="/auth">Start free trial</Link></Button>
        </div>
      </section>

      <LegalFooter />
    </div>
  );
}
