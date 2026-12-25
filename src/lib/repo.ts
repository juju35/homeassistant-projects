// Repository facts read at build time from the GitHub API (github.ts): when it was created (the "New" badge) and its stars.
import { ownerRepos, releasesOf } from "./github";
import { projects, type Project } from "./projects";

export interface Repo {
  created: string; // ISO
  stars: number;
  /** Downloads of every release asset (the Marketplace installs and updates from them). */
  downloads: number;
}

const cache = new Map<string, Promise<Repo | null>>();

export function repoInfo(p: Project): Promise<Repo | null> {
  if (!cache.has(p.slug)) cache.set(p.slug, load(p.slug));
  return cache.get(p.slug)!;
}

async function load(slug: string): Promise<Repo | null> {
  const r = (await ownerRepos()).get(slug);
  if (!r?.created_at) return null;
  const downloads = (await releasesOf(slug)).flatMap((x) => x.assets ?? []).reduce((n, a) => n + (a.download_count ?? 0), 0);
  return { created: r.created_at, stars: r.stargazers_count ?? 0, downloads };
}

// 47170 -> "47k", 1509 -> "1.5k", 860 -> "860"
export const compact = (n: number) =>
  n >= 10_000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);

// "New" badge: the projects whose repository is less than a week old, the 12 newest at most (most of the
// catalogue is a few weeks old: a wider window would put the badge on half the tiles).
export const NEW_DAYS = 7;
export const NEW_MAX = 12;
/** Every project created these last days, newest first (the News page). */
export async function weekProjects(now = Date.now()): Promise<{ project: Project; created: string }[]> {
  const all = await Promise.all(projects.map(async (project) => ({ project, created: (await repoInfo(project))?.created ?? "" })));
  return all
    .filter(({ created }) => created && now - Date.parse(created) < NEW_DAYS * 86_400_000)
    .sort((a, b) => b.created.localeCompare(a.created) || a.project.title.localeCompare(b.project.title));
}
let fresh: Promise<Set<string>> | undefined;
export function newSlugs(): Promise<Set<string>> {
  fresh ??= weekProjects().then((all) => new Set(all.slice(0, NEW_MAX).map(({ project }) => project.slug)));
  return fresh;
}
