// What the pages need from the GitHub API, asked once per build and shared by releases.ts, changelog.ts and repo.ts: the
// list of the owner's repositories (a few requests) and the releases of each project (one request each). The workflows of
// a repository may make 1,000 requests an hour in all: never ask the API from anywhere else in the pages.
// An API that can't be reached stops the build (see sources.ts), unless ALLOW_MISSING_SOURCES is set.
import { OWNER } from "./projects";
import { fetchSource, tolerant } from "./sources";

export interface ApiRelease {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: { download_count?: number }[];
}
export interface ApiRepo {
  name: string;
  created_at?: string;
  stargazers_count?: number;
}

const PER_PAGE = 100;

async function list<T>(path: string, what: string, pages: number): Promise<T[] | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "homeassistant-projects" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const api = process.env.GITHUB_API_URL ?? "https://api.github.com";
  const all: T[] = [];
  for (let page = 1; page <= pages; page++) {
    const res = await fetchSource(`${api}/${path}?per_page=${PER_PAGE}&page=${page}`, {
      what, optional: true, init: { headers }, tolerant: import.meta.env.DEV || tolerant(),
    });
    if (!res) return page === 1 ? null : all;
    const rows = (await res.json()) as T[];
    all.push(...rows);
    if (rows.length < PER_PAGE) break;
  }
  return all;
}

const releases = new Map<string, Promise<ApiRelease[]>>();
/** The published releases of a repository, newest first. */
export function releasesOf(slug: string): Promise<ApiRelease[]> {
  if (!releases.has(slug)) {
    releases.set(slug, list<ApiRelease>(`repos/${OWNER}/${slug}/releases`, `${slug} releases`, 5).then((all) =>
      (all ?? []).filter((r) => !r.draft && r.tag_name && r.published_at).sort((a, b) => b.published_at!.localeCompare(a.published_at!))));
  }
  return releases.get(slug)!;
}

let repos: Promise<Map<string, ApiRepo>> | undefined;
/** The owner's public repositories, by name. */
export function ownerRepos(): Promise<Map<string, ApiRepo>> {
  repos ??= list<ApiRepo>(`users/${OWNER}/repos`, "list of repositories", 20).then((all) => new Map((all ?? []).map((r) => [r.name, r])));
  return repos;
}
