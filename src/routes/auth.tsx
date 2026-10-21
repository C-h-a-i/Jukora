import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SUPPORT_WA_LINK } from "@/lib/config";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to FeeBook" },
      { name: "description", content: "Sign in or start your 7-day free FeeBook trial." },
      { property: "og:title", content: "Sign in to FeeBook" },
      { property: "og:description", content: "Sign in or start your 7-day free FeeBook trial." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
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
      if (error) { toast.error(error.message); return; }
      if (data.session) navigate({ to: "/onboarding" });
      else toast.error("Could not create account. Try signing in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error("Wrong email or password"); return; }
      navigate({ to: "/home" });
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-5 py-10">
      <Link to="/" className="font-display text-2xl font-bold text-primary">FeeBook</Link>
      {sent ? (
        <div className="space-y-3 rounded-2xl border bg-card p-6 shadow-soft">
          <h1 className="text-xl font-bold">Check your email</h1>
          <p className="text-muted-foreground">We sent a link to <b>{email}</b>. Tap it to confirm your account, then come back and sign in.</p>
          <Button variant="outline" className="w-full" onClick={() => { setSent(false); setMode("signin"); }}>Go to sign in</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-soft">
          <div>
            <h1 className="text-xl font-bold">{mode === "signup" ? "Start your free trial" : "Welcome back"}</h1>
            <p className="text-sm text-muted-foreground">{mode === "signup" ? "7 days free. No card needed." : "Sign in to your account."}</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw">Password</Label>
            <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12" />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </Button>
          {mode === "signin" && (
            <p className="text-center text-sm text-muted-foreground">
              Forgot your password?{" "}
              <a href={SUPPORT_WA_LINK} target="_blank" rel="noreferrer" className="font-semibold text-primary">
                Message us on WhatsApp
              </a>
            </p>
          )}
          {mode === "signup" && (
            <p className="text-center text-xs text-muted-foreground">
              By creating an account you agree to the{" "}
              <Link to="/terms" className="underline">Terms</Link> and{" "}
              <Link to="/privacy" className="underline">Privacy Policy</Link>.
            </p>
          )}
          <button type="button" className="w-full text-sm text-primary" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
            {mode === "signup" ? "Already have an account? Sign in" : "New here? Start free trial"}
          </button>
        </form>
      )}
    </div>
  );
}
