import { SITE_URL } from "./config";

export const STATIC_PATHS = ["/", "/for-tutors", "/privacy", "/terms"];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Build sitemap XML from paths (exported for tests). */
export function sitemapXml(entries: { path: string; lastmod?: string | null }[]): string {
  const urls = entries
    // Areas are stored in the "society" list; their public pages live under /tutors/area/.
    .map((e) => ({ ...e, path: e.path.replace(/^\/tutors\/society\//, "/tutors/area/") }))
    .map((e) => `  <url><loc>${esc(SITE_URL + e.path)}</loc>${e.lastmod ? `<lastmod>${e.lastmod.slice(0, 10)}</lastmod>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

