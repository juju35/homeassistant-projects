// The latest versions of the maintained projects (News page and releases.xml feed), from their changelogs.
import { projects, type Project } from "./projects";
import { getChangelog } from "./changelog";
import { byDay, newest } from "./news.mjs";
import { latestRelease } from "./releases";
import { weekProjects } from "./repo";

export interface NewsItem {
  project: Project;
  title: string;
  version: string;
  date: string; // YYYY-MM-DD
  html: string;
  anchor: string; // id of the version on the project page
  at: string; // release time when known, else the date
}

export async function news(n: number, perProject = 1): Promise<NewsItem[]> {
  const all = await Promise.all(
    projects.map(async (p) => {
      const [log, rel] = await Promise.all([getChangelog(p), latestRelease(p)]);
      return (log?.entries ?? []).slice(0, perProject).map((e) => ({
        project: p, title: p.title, version: e.version, date: e.date ?? "", html: e.html, anchor: e.id,
        // Same-day versions in the order they were released
        at: rel && rel.tag.replace(/^v/, "") === e.version ? rel.date : e.date ?? "",
      }));
    }),
  );
  return newest(all.flat(), n);
}

/** The News page's feature releases, day by day; the first version of a new project is left to its « Just arrived » part. */
export async function newsDays(days: number) {
  const fresh = new Set((await weekProjects()).map(({ project }) => project.slug));
  const all = await Promise.all(
    projects.map(async (project) => {
      const log = await getChangelog(project);
      const entries = log?.entries ?? [];
      const first = fresh.has(project.slug) && log?.total === entries.length ? entries.at(-1) : undefined;
      return entries
        .filter((e) => e !== first)
        .map((e) => ({ project, title: project.title, version: e.version, date: e.date ?? "", html: e.html, anchor: e.id }));
    }),
  );
  return byDay(all.flat(), days);
}
