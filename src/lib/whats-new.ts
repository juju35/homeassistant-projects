// The latest versions of the maintained projects (home page strip and releases.xml feed), from their changelogs.
import { projects, type Project } from "./projects";
import { getChangelog } from "./changelog";
import { featureCount, featured, isMajorRelease, isNotable, newest } from "./news.mjs";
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
  isNew?: boolean;
  isMajor?: boolean;
  features?: number;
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

/** Home page "What's new" selection: new projects and feature/major releases only, skipping fix-only patches. */
export async function featuredNews(n: number): Promise<NewsItem[]> {
  const fresh = await newSlugs();
  const items = await Promise.all(
    projects.map(async (p): Promise<NewsItem | null> => {
      const isNew = fresh.has(p.slug);
      const [log, rel, repo] = await Promise.all([
        getChangelog(p),
        latestRelease(p),
        isNew ? repoInfo(p) : Promise.resolve(null),
      ]);
      const entries = log?.entries ?? [];
      const notable = entries.find((e) => isNotable(e.html));
      const picked = notable ?? (isNew ? entries[0] : undefined);

      if (!picked && !isNew) return null;

      const version = picked?.version ?? rel?.tag.replace(/^v/, "") ?? "1.0.0";
      const date = picked?.date ?? (rel?.date ?? repo?.created ?? "").slice(0, 10);
      const html = picked && isNotable(picked.html) ? picked.html : `<p>${p.tagline}</p>`;
      const anchor = picked?.id ?? "changelog";
      const at =
        rel && rel.tag.replace(/^v/, "") === version
          ? rel.date
          : isNew && date === (rel?.date ?? "").slice(0, 10)
            ? rel?.date ?? repo?.created ?? date
            : date;

      return {
        project: p,
        title: p.title,
        version,
        date,
        html,
        anchor,
        at,
        isNew,
        isMajor: isMajorRelease(version, html),
        features: featureCount(html),
      };
    }),
  );
  return featured(items.filter((i): i is NewsItem => i !== null), n);
}
