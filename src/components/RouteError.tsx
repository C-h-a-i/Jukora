import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { reportLovableError } from "@/lib/lovable-error-reporting";

/**
 * Shown when a page fails to load (for example the database didn't answer in time). Used for every route,
 * so a hiccup never shows the router's bare "Something went wrong" screen. Translated, with a retry.
 */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const { t } = useT();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_route_error_component" });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md space-y-3 text-center" role="alert">
        <h1 className="text-xl font-bold">{t.pageErrTitle}</h1>
        <p className="text-muted-foreground">{t.pageErrBody}</p>
        <div className="flex flex-wrap justify-center gap-2 pt-3">
          <Button
            className="h-11"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            {t.tryAgain}
          </Button>
          <Button asChild variant="outline" className="h-11">
            <a href="/">{t.goHome}</a>
          </Button>
        </div>
      </div>
    </main>
  );
}
