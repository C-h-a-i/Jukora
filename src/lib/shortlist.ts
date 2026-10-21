import { useCallback, useEffect, useState } from "react";
import type { TutorCard } from "./search";

/** Parents can shortlist tutors to compare (max 3). Kept in this browser only. */
export const SHORTLIST_MAX = 3;
const KEY = "feebook.shortlist.v1";
const EVENT = "feebook-shortlist";

function read(): TutorCard[] {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(v) ? (v as TutorCard[]).filter((c) => c && typeof c.slug === "string").slice(0, SHORTLIST_MAX) : [];
  } catch {
    return [];
  }
}

function write(list: TutorCard[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage blocked (private mode): the shortlist still works for this page view
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Pure helper (tested): add/remove a tutor. Returns null when the list is full. */
export function toggleIn(list: TutorCard[], card: TutorCard): TutorCard[] | null {
  if (list.some((c) => c.slug === card.slug)) return list.filter((c) => c.slug !== card.slug);
  if (list.length >= SHORTLIST_MAX) return null;
  return [...list, card];
}

export function useShortlist() {
  const [list, setList] = useState<TutorCard[]>([]);
  useEffect(() => {
    const sync = () => setList(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((card: TutorCard): boolean => {
    const next = toggleIn(read(), card);
    if (!next) return false;
    setList(next);
    write(next);
    return true;
  }, []);

  const clear = useCallback(() => {
    setList([]);
    write([]);
  }, []);

  return { list, has: (slug: string) => list.some((c) => c.slug === slug), toggle, clear };
}
