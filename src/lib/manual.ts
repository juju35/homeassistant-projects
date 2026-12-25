// The user manual of a project (`manual` in projects.yaml): its chapters, read at build time from the pages of its
// repository, so a new chapter shows by itself. Without the pages (another kind of manual), only its address is known.
import { marked } from "marked";
import { fetchSource, tolerant } from "./sources";
import { rawUrl } from "./readme";
import { frontMatter, links, summary } from "./manual-pages.mjs";
import type { Project } from "./projects";

export interface Chapter {
  title: string;
  subtitle: string;
  icon: string;
  url: string;
}
export interface Manual {
  url: string;
  /** The welcome page's « in short », as HTML. */
  summary: string;
  chapters: Chapter[];
}

const cache = new Map<string, Promise<Manual | null>>();

async function load(p: Project): Promise<Manual | null> {
  if (!p.manual) return null;
  const root = p.manual.replace(/\/?$/, "/");
  const pages = new Map<string, string>();
  const get = async (file: string) => {
    const res = await fetchSource(rawUrl(p.slug, `docs/content/${file}`), {
      what: `${p.slug} manual, ${file}`, optional: true, tolerant: import.meta.env.DEV || tolerant(),
    });
    return res ? res.text() : null;
  };
  // From the welcome page, link by link
  let queue = ["index.md", "getting-started.md"];
  const seen = new Set(queue);
  while (queue.length) {
    const texts = await Promise.all(queue.map(get));
    texts.forEach((t, i) => t && pages.set(queue[i], t));
    queue = [...new Set(texts.flatMap((t) => (t ? links(t) : [])))].filter((f) => !seen.has(f));
    for (const f of queue) seen.add(f);
  }
  const home = pages.get("index.md");
  pages.delete("index.md");
  const chapters = [...pages]
    .map(([file, md]) => ({ ...frontMatter(md), url: `${root}${file.replace(/\.md$/, ".html")}` }))
    .filter((c) => c.title)
    .sort((a, b) => a.order - b.order);
  return { url: root, summary: home ? (marked.parseInline(summary(home), { async: false }) as string) : "", chapters };
}

export function getManual(p: Project): Promise<Manual | null> {
  if (!cache.has(p.slug)) cache.set(p.slug, load(p));
  return cache.get(p.slug)!;
}
