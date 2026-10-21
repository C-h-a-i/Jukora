import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Payment, Reminder, Student } from "./fees";
import { getAccess, type Subscription } from "./subscription";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  user_type: "tutor" | "centre" | null;
  batches_enabled: boolean;
  upi_id: string | null;
}
export interface Batch {
  id: string;
  name: string;
}

async function fetchAll() {
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user?.id;
  if (!uid) throw new Error("Not signed in");
  const [p, s, st, b, pay, rem, role] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
    supabase.from("subscriptions").select("*").eq("user_id", uid).maybeSingle(),
    supabase.from("students").select("*").order("name"),
    supabase.from("batches").select("id,name").order("name"),
    supabase.from("payments").select("*").order("created_at", { ascending: false }).range(0, 9999),
    supabase.from("reminders").select("*").order("sent_at", { ascending: false }).range(0, 9999),
    supabase.rpc("has_role", { _user_id: uid, _role: "admin" }),
  ]);
  for (const r of [p, s, st, b, pay, rem]) if (r.error) throw r.error;
  return {
    userId: uid,
    profile: p.data as Profile | null,
    subscription: s.data as Subscription | null,
    students: (st.data ?? []) as Student[],
    batches: (b.data ?? []) as Batch[],
    payments: (pay.data ?? []) as Payment[],
    reminders: (rem.data ?? []) as Reminder[],
    isAdmin: !!role.data,
  };
}

export type AppData = Awaited<ReturnType<typeof fetchAll>>;

export function useAppData() {
  const q = useQuery({ queryKey: ["app"], queryFn: fetchAll });
  const access = getAccess(q.data?.subscription ?? null);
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
      toast("Your plan has ended. Renew to add or edit.");
      navigate({ to: "/paywall" });
      return;
    }
    fn();
  };
}
