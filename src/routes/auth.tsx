import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { SUPPORT_WA_LINK } from "@/lib/config";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getT, useT } from "@/lib/i18n";
import { useBillingEnabled } from "@/lib/billing";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to FeeBook" },
      { name: "description", content: "Sign in to FeeBook or create your account." },
      { property: "og:title", content: "Sign in to FeeBook" },
      { property: "og:description", content: "Sign in to FeeBook or create your account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

export function AuthPage() {
  const navigate = useNavigate();
  const { t } = useT();
  const billing = useBillingEnabled();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [sent, setSent] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Already signed in? Go straight to the app.
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/home", replace: true });
    });
  }, [navigate]);

  async function signInWithGoogle() {
    setGoogleBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) {
        toast.error("Google sign-in didn’t finish. Try again or use email and password.");
        return;
      }
      if (result.redirected) return;
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        toast.error("Google sign-in didn’t finish. Try again or use email and password.");
        return;
      }
      navigate({ to: "/home", replace: true });
    } catch {
      toast.error("Google sign-in didn’t finish. Try again or use email and password.");
    } finally {
      setGoogleBusy(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      setBusy(false);
      if (error) { toast.error(friendlyAuthError(error.message)); return; }
      if (data.session) navigate({ to: "/onboarding" });
      else toast.error(t.couldNotCreate);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(t.wrongPw); return; }
      navigate({ to: "/home" });
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div className="flex items-center justify-between gap-2">
        <Link to="/for-tutors" className="font-display text-2xl font-bold text-primary">FeeBook</Link>
        <LanguageSwitcher />
      </div>
      {sent ? (
        <div className="space-y-3 rounded-2xl border bg-card p-6 shadow-soft">
          <h1 className="text-xl font-bold">Check your email</h1>
          <p className="text-muted-foreground">We sent a link to <b>{email}</b>. Tap it to confirm your account, then come back and sign in.</p>
          <Button variant="outline" className="w-full" onClick={() => { setSent(false); setMode("signin"); }}>Go to sign in</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-soft">
          <div>
            <h1 className="text-xl font-bold">{mode === "signup" ? (billing ? t.startTrialTitle : t.freeSignupTitle) : t.welcomeBack}</h1>
            <p className="text-sm text-muted-foreground">{mode === "signup" ? (billing ? t.startTrialSub : t.freeSignupSub) : t.signInSub}</p>
          </div>
          <Button type="button" variant="outline" size="lg" className="w-full" disabled={busy || googleBusy} onClick={signInWithGoogle}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="currentColor"><path d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36ZM12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A10 10 0 0 0 12 22ZM6.41 13.92a6 6 0 0 1 0-3.84V7.49H3.07a10 10 0 0 0 0 9.02l3.34-2.59ZM12 5.96c1.47 0 2.79.5 3.83 1.51l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.93 5.49l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z" /></svg>
            {googleBusy ? t.pleaseWait : "Continue with Google"}
          </Button>
          <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span>or</span><span className="h-px flex-1 bg-border" /></div>
          <div className="space-y-1.5">
            <Label htmlFor="email">{t.email}</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw">{t.password}</Label>
            <div className="relative">
              <Input
                id="pw"
                type={showPw ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? t.hidePw : t.showPw}
                className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-muted-foreground"
              >
                {showPw ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            {mode === "signup" && <p className="text-sm text-muted-foreground">{t.pwHint}</p>}
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy || googleBusy}>
            {busy ? t.pleaseWait : mode === "signup" ? t.createAccount : t.signIn}
          </Button>
          {mode === "signin" && (
            <p className="text-center text-sm text-muted-foreground">
              {t.forgotPw}{" "}
              <a href={SUPPORT_WA_LINK} target="_blank" rel="noreferrer" className="font-semibold text-primary">
                {t.messageUsWa}
              </a>
            </p>
          )}
          {mode === "signup" && (
            <p className="text-center text-xs text-muted-foreground">
              {t.agree[0]}
              <Link to="/terms" className="underline">{t.terms}</Link>
              {t.agree[1]}
              <Link to="/privacy" className="underline">{t.privacyPolicy}</Link>
              {t.agree[2]}
            </p>
          )}
          <button type="button" className="w-full text-sm text-primary" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
            {mode === "signup" ? t.haveAccount : t.newHere}
          </button>
        </form>
      )}
    </div>
  );
}

/** Plain-language versions of the login provider's error messages. */
function friendlyAuthError(msg: string) {
  const t = getT();
  const m = msg.toLowerCase();
  if (m.includes("at least 6")) return t.pwShort;
  if (m.includes("weak") || m.includes("guess")) return t.pwWeak;
  if (m.includes("already registered") || m.includes("already exists")) return t.emailTaken;
  if (m.includes("invalid") && m.includes("email")) return t.emailBad;
  return msg;
}
