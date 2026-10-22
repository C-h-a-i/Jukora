import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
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
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { t } = useT();
  const billing = useBillingEnabled();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [sent, setSent] = useState(false);

  // Already signed in? Go straight to the app.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/home", replace: true });
    });
  }, [navigate]);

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
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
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
