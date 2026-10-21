import { LANGS } from "@/lib/lang";
import { setUILang, useUILang } from "@/lib/i18n";

/** English / ಕನ್ನಡ / हिन्दी toggle for the whole app. Remembered on this phone. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useUILang();
  return (
    <div role="group" aria-label="Language / ಭಾಷೆ / भाषा" className={`inline-flex rounded-full border bg-card p-0.5 text-sm ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setUILang(l.code)}
          aria-pressed={lang === l.code}
          className={`min-h-10 min-w-11 rounded-full px-3 font-semibold transition ${
            lang === l.code ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          {l.code === "en" ? "EN" : l.native}
        </button>
      ))}
    </div>
  );
}
