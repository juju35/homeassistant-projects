// sitemap.xml: the home page, the catalog, get started, news, brands, stats, roadmap and contributions pages, one page per project and the chapters of the user manuals.
import type { APIRoute } from "astro";
import { getManual } from "../lib/manual";
import { projects } from "../lib/projects";

export const GET: APIRoute = async ({ site }) => {
  const manuals = await Promise.all(projects.filter((p) => p.manual).map(getManual));
  const root = new URL(import.meta.env.BASE_URL.replace(/\/?$/, "/"), site);
  const urls = [root.href, new URL("catalog/", root).href, new URL("get-started/", root).href, new URL("news/", root).href, new URL("brands/", root).href, new URL("stats/", root).href, new URL("roadmap/", root).href, new URL("contributing/", root).href, ...projects.map((p) => new URL(`projects/${p.slug}/`, root).href), ...manuals.flatMap((m) => (m?.home ? [m.home, ...m.chapters] : []).map((c) => new URL(c.url, root).href))];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
    "\n</urlset>\n";
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
