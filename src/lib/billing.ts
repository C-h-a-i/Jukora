import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/pending-database";

/**
 * Is the paid plan switched on? FeeBook is free while we onboard tutors.
 * The switch lives in the database (Admin → Billing), so it can be flipped without a new release.
 * If the check fails we assume free: a hidden price is better than showing a paywall by mistake.
 * The database enforces the real rule either way.
 */
export async function fetchBillingEnabled(): Promise<boolean> {
  const { data, error } = await supabase.rpc("billing_status");
  if (error || !data) return false;
  return data.enabled === true;
}

/** `initial` comes from a route loader on server-rendered pages, so prices never flash in or out. */
export function useBillingEnabled(initial?: boolean): boolean {
  const q = useQuery({
    queryKey: ["billing"],
    queryFn: fetchBillingEnabled,
    staleTime: 5 * 60_000,
    ...(initial === undefined ? {} : { initialData: initial }),
  });
  return q.data ?? false;
}
