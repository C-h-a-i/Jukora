import type { ReactNode } from "react";

/**
 * The signed-in app's card. In its own file so the install prompt (loaded on every page) can use it
 * without pulling in AppShell and its data layer.
 */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border-2 border-ink bg-card p-4 shadow-[2px_2px_0_var(--ink)] ${className}`}
    >
      {children}
    </div>
  );
}
