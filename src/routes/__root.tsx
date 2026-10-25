import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";
// Starts listening for the "can install" event as early as possible.
import "@/components/InstallApp";
import { RouteError } from "@/components/RouteError";
import { THEME_SCRIPT } from "@/components/ThemeToggle";
import { Logo } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

// Any unknown URL: the notebook look, the visitor's language, and one clear way back.
function NotFoundComponent() {
  const { t } = useT();
  useEffect(() => {
    document.title = t.nf.metaTitle;
  }, [t]);
  return (
    <div className="min-h-screen bg-washi">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto grid max-w-3xl place-items-center px-4 py-16">
        <div className="relative w-full max-w-md rounded-3xl border-2 border-ink bg-card p-8 text-center shadow-sticker-lg">
          <div
            className="pointer-events-none absolute inset-0 rounded-3xl bg-ruled opacity-60"
            aria-hidden
          />
          <p className="numeral-outline relative text-7xl" aria-hidden>
            404
          </p>
          <h1 className="relative mt-4 text-2xl font-black">{t.nf.title}</h1>
          <p className="relative mt-2 text-muted-foreground">{t.nf.body}</p>
          <Button asChild className="relative mt-6">
            <Link to="/">{t.goHome}</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Jukora: find trusted tutors near you" },
      {
        name: "description",
        content:
          "Tutors trusted by families from your child's school and area in Bengaluru. Free for parents.",
      },
      { name: "theme-color", content: "#2c3c8c" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Jukora" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      // Self-hosted fonts (src/fonts.css). Preload the two every page paints first: body text and headings.
      {
        rel: "preload",
        href: "/fonts/zen-kaku-latin-400.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/zen-maru-latin-900.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: RouteError,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    // The database client loads after first paint instead of in the first-load bundle.
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    void import("@/integrations/supabase/client").then(({ supabase }) => {
      if (cancelled) return;
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [router, queryClient]);

  // Register the service worker that makes Jukora installable (published site only).
  useEffect(() => {
    if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
