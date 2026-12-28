import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Brand";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { OPERATOR_NAME, OPERATOR_URL } from "@/lib/config";
import { useT } from "@/lib/i18n";

/** Simple readable layout for the privacy policy and terms pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-16">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="mt-8 space-y-6 leading-relaxed [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_p]:text-foreground/90 [&_ul]:space-y-1.5">
          {children}
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}

export function LegalFooter() {
  const { t } = useT();
  return (
    <footer className="pb-8 text-center text-sm text-muted-foreground">
      <p>
        {t.madeBy[0]}
        <a
          href={OPERATOR_URL}
          target="_blank"
          rel="noopener author"
          className="inline-flex min-h-11 items-center font-bold text-foreground underline"
        >
          {OPERATOR_NAME}
        </a>
        {t.madeBy[1]}
      </p>
      © {new Date().getFullYear()} Jukora ·{" "}
      <Link to="/privacy" className="underline">
        {t.privacy}
      </Link>{" "}
      ·{" "}
      <Link to="/terms" className="underline">
        {t.terms}
      </Link>
    </footer>
  );
}
