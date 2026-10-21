import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { TutorProfile } from "./profile";

// Kept out of the route files so screens that only need the data (Home, Fees) don't load the editor.
export const PROFILE_KEY = ["tutor-profile"];

/** The signed-in tutor's public page settings (null = not created yet). */
export function useTutorProfile() {
  return useQuery({
    queryKey: PROFILE_KEY,
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data, error } = await supabase.from("tutor_profiles").select("*").eq("user_id", u.user.id).maybeSingle();
      if (error) throw error;
      return (data as TutorProfile | null) ?? null;
    },
  });
}

export function pageUrl(slug: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://getfeebook.in";
  return `${origin}/t/${slug}`;
}
