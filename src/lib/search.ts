import { supabase } from "@/integrations/supabase/client";
import { budgetRange, type MatchQuery } from "./match";
import type { Retention } from "./profile";

/** One tutor in parent search results (built by search_tutors() in the database). */
export interface TutorCard {
  slug: string;
  name: string;
  photo_url: string | null;
  headline: string;
  subjects: string[];
  classes: string[];
  boards: string[];
  modes: string[];
  area: string;
  fee_from: number | null;
  fee_to: number | null;
  experience_years: number | null;
  strengths: string[];
  top_strength: string | null;
  enquiry_phone: string | null;
  school_count: number | null; // verified from records, only when 2+
  society_count: number | null;
  lives_in_society: boolean; // self-reported by the tutor
  place_name: string | null;
  level_fit: string[];
  board_match: boolean | null;
  near: boolean | null;
  completeness: number;
  retention: Retention | null;
  missing: ("subject" | "class" | "budget")[]; // for alternatives: what doesn't match
  match_reason:
    | { type: "school" | "society"; count: number; name: string }
    | { type: "lives_in_society"; name: string }
    | { type: "level"; strength: string }
    | { type: "board"; board: string }
    | { type: "near"; area: string }
    | { type: "subject" };
}

export interface SearchResult {
  results: TutorCard[];
  total: number;
  alternatives: TutorCard[];
}

/** Map what the parent chose to the database search. */
export function searchArgs(q: MatchQuery, limit = 20, offset = 0) {
  const [min, max] = budgetRange(q.budget);
  return {
    _school: q.school ?? null,
    _society: q.society ?? null,
    _place: q.place ?? null,
    _place_kind: q.placeKind ?? "school",
    _grade: q.grade ?? null,
    _subject: q.subject ?? null,
    _level: q.level ?? null,
    _budget_min: min,
    _budget_max: max,
    _mode: q.mode ?? null,
    _limit: limit,
    _offset: offset,
  };
}

export async function searchTutors(q: MatchQuery, limit = 20, offset = 0): Promise<SearchResult> {
  const { data, error } = await supabase.rpc("search_tutors", searchArgs(q, limit, offset));
  if (error) throw error;
  const r = (data ?? {}) as unknown as Partial<SearchResult>;
  return { results: r.results ?? [], total: r.total ?? 0, alternatives: r.alternatives ?? [] };
}
