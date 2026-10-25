import { LANGS } from "@/lib/lang";
import { setUILang, useUILang } from "@/lib/i18n";
import { ThemeToggle } from "@/components/ThemeToggle";

/** English / ಕನ್ನಡ / हिन्दी toggle for the whole app, plus the light/dark switch. Remembered on this phone. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useUILang();
  return (
    <div className={`inline-flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <div role="group" aria-label="Language / ಭಾಷೆ / भाषा" className="inline-flex rounded-full border-2 border-ink bg-card p-0.5 text-sm">
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setUILang(l.code)}
            aria-pressed={lang === l.code}
            className={`min-h-11 min-w-11 rounded-full px-2 font-bold transition sm:px-3 ${
              lang === l.code ? "bg-primary text-primary-foreground" : "text-foreground"
            }`}
          >
            {l.code === "en" ? "EN" : <span style={{ fontFamily: "system-ui, sans-serif" }}>{l.native}</span>}
          </button>
        ))}
      </div>
      <ThemeToggle />
    </div>
  );
}
