// The latest versions of the maintained projects (News page and releases.xml feed), from their changelogs.
import { projects, type Project } from "./projects";
import { getChangelog } from "./changelog";
import { byDay, newest } from "./news.mjs";
import { latestRelease } from "./releases";
import { newSlugs, repoInfo } from "./repo";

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

/** The projects created this week (the ones with the New badge), newest first. */
export async function newProjects(): Promise<{ project: Project; created: string }[]> {
  const fresh = await newSlugs();
  const all = await Promise.all(
    projects.filter((p) => fresh.has(p.slug)).map(async (project) => ({ project, created: (await repoInfo(project))!.created })),
  );
  return all.sort((a, b) => b.created.localeCompare(a.created));
}

/** The News page's feature releases, day by day; the first version of a new project is left to `newProjects`. */
export async function newsDays(days: number) {
  const fresh = await newSlugs();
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
