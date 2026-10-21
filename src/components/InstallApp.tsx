import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";

// Chrome/Android fires this event when the app can be installed.
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

function isStandalone() {
  return (
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}
function isIos() {
  return typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/** "Install FeeBook" button: native prompt on Android/Chrome, instructions on iPhone. */
function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);
  const installed = isStandalone();
  const canPrompt = !!deferred && !installed;
  const showIosHelp = !installed && !deferred && isIos();
  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    force((n) => n + 1);
  }
  return { installed, canPrompt, showIosHelp, install };
}

function IosSteps() {
  return (
    <p className="text-sm text-muted-foreground">
      On iPhone: tap <Share className="inline size-4 align-text-bottom" /> <b>Share</b> in Safari, then{" "}
      <b>Add to Home Screen</b>.
    </p>
  );
}

/** Dismissible card for the home screen. */
export function InstallCard() {
  const { canPrompt, showIosHelp, install } = useInstall();
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem("feebook-install-dismissed") === "1";
    } catch {
      return false;
    }
  });
  if (hidden || (!canPrompt && !showIosHelp)) return null;
  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem("feebook-install-dismissed", "1");
    } catch {
      /* ignore */
    }
  };
  return (
    <Card className="relative space-y-2 pr-10">
      <button aria-label="Dismiss" onClick={dismiss} className="absolute right-3 top-3 text-muted-foreground">
        <X className="size-4" />
      </button>
      <p className="text-sm">
        <b>Install FeeBook</b> on your phone for one-tap access, like any other app.
      </p>
      {canPrompt ? (
        <Button size="sm" onClick={install}>
          <Download /> Install app
        </Button>
      ) : (
        <IosSteps />
      )}
    </Card>
  );
}

/** Row for the settings page; stays available after the home card is dismissed. */
export function InstallSetting() {
  const { installed, canPrompt, showIosHelp, install } = useInstall();
  if (installed || (!canPrompt && !showIosHelp)) return null;
  return canPrompt ? (
    <Button variant="outline" className="w-full justify-start" onClick={install}>
      <Download /> Install FeeBook app
    </Button>
  ) : (
    <Card>
      <IosSteps />
    </Card>
  );
}
