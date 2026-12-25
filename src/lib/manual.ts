// The user manual of a project (`manual` in projects.yaml), read on this site: its chapters are the pages of its repository
// (docs/content/*.md), taken at build time, so a new chapter shows by itself. Without the pages (another kind of manual),
// only its address is known.
import { marked, Marked } from "marked";
import { fetchSource, tolerant } from "./sources";
import { rawUrl } from "./readme";
import { MANUAL_PREFIX, anchor, anchors, bodyOf, frontMatter, links, manualUrl, summary } from "./manual-pages.mjs";
import { alerts, codeCopy, fixHtml, getDocs, haButtons, siteLinks, tableLabels } from "./docs";
import { idsOf, sanitizeReadme } from "./readme-html";
import { imageSize } from "./imgsize";
import { optimizedSet } from "./optimize";
import { repoUrl, type Project } from "./projects";

export interface Chapter {
  /** File name without its extension, "" for the welcome page. */
  page: string;
  file: string;
  title: string;
  subtitle: string;
  icon: string;
  url: string;
  md: string;
}
export interface Manual {
  url: string;
  /** The welcome page's « in short », as HTML. */
  summary: string;
  home?: Chapter;
  /** Without the welcome page. */
  chapters: Chapter[];
  /** File names of the captures, from their name in the text. */
  shot: (name: string, dark: boolean) => string;
}

const cache = new Map<string, Promise<Manual | null>>();

async function load(p: Project): Promise<Manual | null> {
  if (!p.manual) return null;
  const pages = new Map<string, string>();
  const get = async (file: string) => {
    const res = await fetchSource(rawUrl(p.slug, `docs/${file}`), {
      what: `${p.slug} manual, ${file}`, optional: true, tolerant: import.meta.env.DEV || tolerant(),
    });
    return res ? res.text() : null;
  };
  // From the welcome page, link by link
  let queue = ["index.md", "getting-started.md"];
  const seen = new Set(queue);
  while (queue.length) {
    const texts = await Promise.all(queue.map((f) => get(`content/${f}`)));
    texts.forEach((t, i) => t && pages.set(queue[i], t));
    queue = [...new Set(texts.flatMap((t) => (t ? links(t) : [])))].filter((f) => !seen.has(f));
    for (const f of queue) seen.add(f);
  }
  const all = [...pages]
    .map(([file, md]) => {
      const page = file === "index.md" ? "" : file.replace(/\.md$/, "");
      return { ...frontMatter(md), page, file, url: manualUrl(p.slug, page), md };
    })
    .filter((c) => c.title)
    .sort((a, b) => a.order - b.order);
  const home = all.find((c) => !c.page);
  // Some projects name their captures light-x.png and dark-x.png instead of x.png and x-dark.png
  const before = /"dark" : "light"\}-\$\{name\}/.test((await get("guide.config.mjs")) ?? "");
  return {
    url: home ? home.url : p.manual,
    summary: home ? (marked.parseInline(summary(home.md), { async: false }) as string) : "",
    home,
    chapters: home ? all.filter((c) => c.page) : [],
    shot: (name, dark) => `screenshots/${before ? `${dark ? "dark" : "light"}-${name}` : `${name}${dark ? "-dark" : ""}`}.png`,
  };
}

export function getManual(p: Project): Promise<Manual | null> {
  if (!cache.has(p.slug)) cache.set(p.slug, load(p));
  return cache.get(p.slug)!;
}

const attr = (s: string) => s.replace(/&(?!\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// A capture by day and its twin by night, re-encoded like the galleries'
async function capture(p: Project, manual: Manual, name: string, width: number, alt: string) {
  const img = async (dark: boolean) => {
    const url = rawUrl(p.slug, manual.shot(name, dark));
    const [set, size] = await Promise.all([optimizedSet(url, { widths: [480, 800, 1200, 1600] }), imageSize(url)]);
    return `<img class="shot-${dark ? "dark" : "light"}" src="${set.src}"${set.srcset ? ` srcset="${set.srcset}" sizes="(max-width: 860px) calc(100vw - 80px), ${width}px"` : ""} alt="${alt}"${size ? ` width="${size.w}" height="${size.h}"` : ""} loading="lazy" decoding="async">`;
  };
  return `<span class="shot has-dark" style="max-width:${width}px">${await img(false)}${await img(true)}</span>`;
}

/** A chapter as HTML, its links leading to this site, and its sections. */
export async function renderChapter(p: Project, manual: Manual, c: Chapter) {
  const known = new Map([...(manual.home ? [manual.home] : []), ...manual.chapters].map((x) => [x.file, x]));
  const sections: { id: string; title: string }[] = [];
  const used = new Set<string>();
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        let id = anchor(text);
        for (let n = 1; used.has(id); n++) id = `${anchor(text)}-${n}`;
        used.add(id);
        if (depth === 2) sections.push({ id: MANUAL_PREFIX + id, title: text.replace(/<[^>]+>/g, "") });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      image({ href, text }) {
        // ![alt](shot:overview|760): put back once the page is sanitized
        const shot = /^shot:([\w-]+)(?:\|(\d+))?$/.exec(href);
        return shot ? `<img src="https://shot.invalid/${shot[1]}/${shot[2] ?? 760}" alt="${attr(text)}">` : `<img src="${attr(href)}" alt="${attr(text)}">`;
      },
    },
  });
  let html = sanitizeReadme(md.parse(bodyOf(c.md), { async: false }) as string, MANUAL_PREFIX, { a: ["btn", "ghost"], p: ["btn-row"] });
  html = html.replace(/href="([\w-]+\.md)(?:#([\w-]+))?"/g, (_m, file: string, hash?: string) => {
    // A wrong link in a manual never stops the site: the page without its anchor, or the file on GitHub
    const to = known.get(file);
    if (!to) return `href="${repoUrl(p)}/blob/main/docs/content/${file}"`;
    return `href="${to.url}${hash && anchors(to.md).has(hash) ? `#${MANUAL_PREFIX}${hash}` : ""}"`;
  });
  html = html.replace(new RegExp(`<a href="#${MANUAL_PREFIX}([^"]*)">([\\s\\S]*?)</a>`, "g"), (m, id: string, text: string) => (used.has(id) ? m : text));
  // Its own README: the documentation of the project's page
  const readmeIds = new Set((await getDocs(p))?.flatMap((s) => [...idsOf(s.html)]) ?? []);
  html = html.replace(new RegExp(`href="${repoUrl(p)}/?(?:#([\\w-]+))?"`, "g"), (m, hash?: string) =>
    !hash ? m : hash === "readme" ? `href="${manualUrl(p.slug).replace(/manual\/$/, "")}#documentation"`
      : readmeIds.has(`readme-${hash}`) ? `href="${manualUrl(p.slug).replace(/manual\/$/, "")}#readme-${hash}"` : m);
  html = codeCopy(tableLabels(haButtons(alerts(fixHtml(siteLinks(html, p.slug), p.slug)))));
  html = html.replace(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g, (_m, l, id, text) =>
    `<h${l} id="${id}">${text}<a class="hl" href="#${id}" aria-label="Link to ${attr(text.replace(/<[^>]+>/g, ""))}">#</a></h${l}>`);
  const shots = [...html.matchAll(/<img src="https:\/\/shot\.invalid\/([\w-]+)\/(\d+)" alt="([^"]*)"[^>]*>/g)];
  const drawn = await Promise.all(shots.map((s) => capture(p, manual, s[1], Number(s[2]), s[3])));
  shots.forEach((s, i) => { html = html.replace(s[0], () => drawn[i]); });
  return { html, sections };
}
