import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase as generatedClient } from "@/integrations/supabase/client";
import type { Database as LiveDatabase, Json } from "@/integrations/supabase/types";

/** Compile-time contracts for checked-in migrations not installed in Cloud yet.
 * This reuses the existing client/session and does NOT install database objects.
 * Missing objects still return normal Data API errors; generated types stay live-only.
 */
type Fn<Args, Returns = Json> = { Args: Args; Returns: Returns };
type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};
type Enquiry = {
  id: string; tutor_id: string; created_at: string; parent_name: string; phone: string;
  grade: number | null; subject: string; place: string; level: string | null;
  mode: string | null; preferred_time: string; message: string; consent_at: string;
  status: string; status_at: string; student_id: string | null;
};
type Review = {
  id: string; tutor_id: string; invite_id: string; rating: number; tags: string[];
  body: string; status: string; hold_reason: string | null; report_count: number;
  tutor_reply: string | null; reply_at: string | null; created_at: string; updated_at: string;
};
type Invite = {
  id: string; tutor_id: string; student_id: string | null; token_hash: string; created_at: string;
};
type MatchingLead = {
  id: string; created_at: string; parent_name: string; phone: string; place_name: string | null;
  area: string; grade: number | null; subject: string | null; level: string | null;
  budget_max: number | null; mode: string | null; note: string; local: boolean;
};
type ReviewQueue = {
  id: string; tutor_name: string; tutor_slug: string | null; rating: number; tags: string[];
  body: string; status: string; hold_reason: string | null; report_count: number;
  reasons: string[]; created_at: string;
};
type PlaceArgs = {
  _school?: string | null; _society?: string | null; _place?: string | null;
  _grade?: number | null; _subject?: string | null; _level?: string | null;
  _mode?: string | null;
};
type PendingFunctions = {
  search_tutors: Fn<PlaceArgs & {
    _place_kind?: string | null; _budget_min?: number | null; _budget_max?: number | null;
    _limit?: number; _offset?: number;
  }>;
  sitemap_entries: Fn<Record<string, never>, { path: string; lastmod: string }[]>;
  get_place: Fn<{ _kind: string; _slug: string }>;
  request_tutor: Fn<PlaceArgs & {
    _name: string; _phone: string; _consent: boolean; _budget_max?: number | null; _note?: string;
  }>;
  get_matching_leads: Fn<{ _limit?: number }, MatchingLead[]>;
  demand_heatmap: Fn<{ _days?: number }, {
    place_name: string; area: string; subject: string; band: string;
    leads: number; open_leads: number; tutors: number;
  }[]>;
  create_enquiry: Fn<{
    _slug: string; _name: string; _phone: string; _consent: boolean;
    _grade?: number | null; _subject?: string; _place?: string;
    _level?: string | null; _mode?: string | null; _preferred_time?: string; _message?: string;
  }>;
  record_profile_view: Fn<{ _slug: string; _visitor: string }, undefined>;
  get_my_growth: Fn<Record<string, never>>;
  create_review_invite: Fn<{ _student_id: string }>;
  get_review_invite: Fn<{ _token: string }>;
  submit_review: Fn<{ _token: string; _rating: number; _tags: string[]; _body: string }>;
  delete_my_review: Fn<{ _token: string }>;
  reply_to_review: Fn<{ _review_id: string; _reply: string }>;
  report_review: Fn<{ _review_id: string; _reporter: string; _reason?: string }>;
  moderate_review: Fn<{ _review_id: string; _action: string }>;
  review_queue: Fn<Record<string, never>, ReviewQueue[]>;
  get_public_reviews: Fn<{ _slug: string }>;
  billing_status: Fn<Record<string, never>, { enabled: boolean; changed_at: string | null }>;
  set_billing: Fn<{ _enabled: boolean; _trial_days?: number }, { enabled: boolean; trials_started: number }>;
};
type PendingTables = {
  tutor_profiles: Omit<LiveDatabase["public"]["Tables"]["tutor_profiles"], "Row" | "Insert" | "Update"> & {
    Row: LiveDatabase["public"]["Tables"]["tutor_profiles"]["Row"] & { og_image_url: string | null };
    Insert: LiveDatabase["public"]["Tables"]["tutor_profiles"]["Insert"] & { og_image_url?: string | null };
    Update: LiveDatabase["public"]["Tables"]["tutor_profiles"]["Update"] & { og_image_url?: string | null };
  };
  enquiries: Table<Enquiry, "tutor_id" | "parent_name" | "phone">;
  reviews: Table<Review, "tutor_id" | "invite_id" | "rating">;
  review_invites: Table<Invite, "tutor_id" | "token_hash">;
};
export type Database = Omit<LiveDatabase, "public"> & {
  public: Omit<LiveDatabase["public"], "Tables" | "Functions"> & {
    Tables: Omit<LiveDatabase["public"]["Tables"], keyof PendingTables> & PendingTables;
    Functions: Omit<LiveDatabase["public"]["Functions"], keyof PendingFunctions> & PendingFunctions;
  };
};
export const supabase = generatedClient as unknown as SupabaseClient<Database>;