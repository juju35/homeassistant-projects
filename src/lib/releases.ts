// Latest release of each repository, read at build time from the GitHub API (github.ts). A repository without a release
// shows no version.
import { releasesOf } from "./github";
import type { Project } from "./projects";

export interface Release {
  tag: string;
  date: string; // ISO
  url: string;
}

const cache = new Map<string, Promise<Release | null>>();

export function latestRelease(p: Project): Promise<Release | null> {
  if (!cache.has(p.slug)) cache.set(p.slug, load(p.slug));
  return cache.get(p.slug)!;
}

async function load(slug: string): Promise<Release | null> {
  const r = (await releasesOf(slug)).find((x) => !x.prerelease && x.html_url);
  return r ? { tag: r.tag_name!, date: r.published_at!, url: r.html_url! } : null;
}

// "Oct 29, 2026"
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
