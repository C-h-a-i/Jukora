import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { photoPathFromUrl } from "@/lib/profile";

// getfeebook.in/t/<slug>/og.png: the link-preview image WhatsApp/Google show for a tutor page.
// The image itself is drawn in the tutor's browser when they save (all languages render properly
// there) and stored in their photo folder; this route serves it from our own domain, with
// /og-default.png as the fallback. Plain fetch + stream, so it runs on Cloudflare Workers.
export const Route = createFileRoute("/t/$slug/og.png")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const fallback = () => Response.redirect(new URL("/og-default.png", request.url).toString(), 302);
        const slug = params.slug.toLowerCase();
        if (!/^[a-z0-9-]{3,40}$/.test(slug)) return fallback();
        try {
          const { data } = await supabase.rpc("get_public_profile", { _slug: slug });
          const src = (data as { og_image_url?: string | null } | null)?.og_image_url ?? null;
          // Only ever proxy files from our own storage bucket.
          if (!src || !photoPathFromUrl(src, import.meta.env["VITE_SUPABASE_URL"] as string)) return fallback();
          const img = await fetch(src);
          if (!img.ok || !img.body) return fallback();
          return new Response(img.body, {
            headers: {
              "content-type": img.headers.get("content-type") ?? "image/png",
              "cache-control": "public, max-age=3600, s-maxage=86400",
            },
          });
        } catch {
          return fallback();
        }
      },
    },
  },
});
