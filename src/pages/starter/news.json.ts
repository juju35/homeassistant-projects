// starter/news.json: new projects and feature releases of the last 90 days, read by Starter (juju35/ha-starter) for
// its What's new tab. Same rule as the home page's What's new: fix-only versions are left out.
import type { APIRoute } from "astro";
import { getChangelog } from "../../lib/changelog";
import { isMajorRelease, isNotable } from "../../lib/news.mjs";
import { projects } from "../../lib/projects";
import { repoInfo } from "../../lib/repo";
import { newsItems } from "../../lib/starter.mjs";

export const GET: APIRoute = async () => {
  const all = await Promise.all(
    projects.map(async (project) => {
      const [repo, log] = await Promise.all([repoInfo(project), getChangelog(project)]);
      return { project, created: repo?.created ?? null, entries: log?.entries ?? [] };
    }),
  );
  const body = {
    version: 1,
    generated: new Date().toISOString(),
    items: newsItems(all, { isNotable, isMajor: isMajorRelease }),
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
