import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { FeeChange, Payment, Reminder, Student } from "./fees";
import { getAccess, type Subscription } from "./subscription";
import { fetchBillingEnabled } from "./billing";
import { getT } from "./i18n";
import { fetchAllPages } from "./paging";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  user_type: "tutor" | "centre" | null;
  batches_enabled: boolean;
  upi_id: string | null;
  message_language?: string;
  photo_key?: string;
}
export interface Batch {
  id: string;
  name: string;
}

async function fetchAll() {
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) throw new Error("Not signed in");
  // Everything that can grow past 1,000 rows is loaded page by page (see paging.ts).
  const [p, s, b, role, billingEnabled, students0, payments, reminders, feeChanges] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
    supabase.from("subscriptions").select("*").eq("user_id", uid).maybeSingle(),
    supabase.from("batches").select("id,name").order("name"),
    supabase.rpc("has_role", { _user_id: uid, _role: "admin" }),
    fetchBillingEnabled(),
    fetchAllPages((from, to) => supabase.from("students").select("*").order("name").order("id").range(from, to)),
    fetchAllPages((from, to) => supabase.from("payments").select("*").order("created_at", { ascending: false }).order("id").range(from, to)),
    fetchAllPages((from, to) => supabase.from("reminders").select("*").order("sent_at", { ascending: false }).order("id").range(from, to)),
    fetchAllPages((from, to) =>
      supabase.from("fee_changes").select("student_id,from_month,monthly_fee").order("from_month").order("id").range(from, to),
    ).catch(() => []), // if the table isn't there yet, everyone just uses monthly_fee
  ]);
  for (const r of [p, s, b]) if (r.error) throw r.error;
  const history = new Map<string, FeeChange[]>();
  for (const c of feeChanges) {
    history.set(c.student_id, [...(history.get(c.student_id) ?? []), { from_month: c.from_month, monthly_fee: c.monthly_fee }]);
  }
  const students = (students0 as Student[]).map((x) => ({ ...x, fee_history: history.get(x.id) ?? [] }));
  return {
    userId: uid,
    profile: p.data as Profile | null,
    subscription: s.data as Subscription | null,
    students,
    batches: (b.data ?? []) as Batch[],
    payments: payments as Payment[],
    reminders: reminders as Reminder[],
    isAdmin: !!role.data,
    billingEnabled,
  };
}

export type AppData = Awaited<ReturnType<typeof fetchAll>>;

export function useAppData() {
  const q = useQuery({ queryKey: ["app"], queryFn: fetchAll });
  // Until the data loads, treat it as free so nobody is bounced to a paywall by mistake.
  const access = getAccess(q.data?.subscription ?? null, new Date(), q.data?.billingEnabled ?? false);
  const usesBatches = !!q.data?.profile && (q.data.profile.user_type === "centre" || q.data.profile.batches_enabled);
  return { ...q, access, usesBatches };
}

export function useRefresh() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["app"] });
}

/** Returns a guard: runs fn only when the plan allows editing, else sends user to the paywall. */
export function useWriteGuard() {
  const { access } = useAppData();
  const navigate = useNavigate();
  return (fn: () => void) => {
    if (!access.canWrite) {
      toast(getT().planEndedToast);
      navigate({ to: "/paywall" });
      return;
    }
    fn();
  };
}
