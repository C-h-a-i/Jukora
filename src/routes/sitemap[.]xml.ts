import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { sitemapXml, STATIC_PATHS } from "@/lib/sitemap";

// getfeebook.in/sitemap.xml: static pages, published tutor pages and local SEO pages (from sitemap_entries()).
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { data } = await supabase.rpc("sitemap_entries");
        const dynamic = ((data as { path: string; lastmod: string | null }[] | null) ?? []).filter((e) => typeof e.path === "string");
        return new Response(sitemapXml([...STATIC_PATHS.map((path) => ({ path })), ...dynamic]), {
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
        });
      },
    },
  },
});
