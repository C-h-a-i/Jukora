import { createMiddleware } from "@tanstack/react-start";

/**
 * Attaches the signed-in tutor's token to every server function call, like the generated
 * `attachSupabaseAuth` in src/integrations/supabase/auth-attacher.ts, but loads the Supabase client
 * on the first call instead of at startup. start.ts registers this one, so the client (about 56 KB
 * gzipped) stays out of the first-load bundle that every parent downloads.
 */
export const attachSupabaseAuthLazy = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
);
