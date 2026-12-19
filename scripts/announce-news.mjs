#!/usr/bin/env node
// Posts a « What's new » digest in the « Announcements » category of the Discussions: the feature releases of the
// projects (never fix-only patches) published since the previous digest, read from the site's releases.xml feed.
//
//   node scripts/announce-news.mjs                    since the last digest (or the last 7 days)
//   node scripts/announce-news.mjs --since 2026-12-01 since that date (first digest, catch-up)
//   add --dry-run to print the post instead of creating it; --feed <file|url> to read another feed
//
// Needs GH_TOKEN (discussions: write) and GITHUB_REPOSITORY. Nothing new → nothing posted.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";
import { featureCount, headline, isMajorRelease, isNotable } from "../src/lib/news.mjs";
import { added } from "./announce.mjs";

export const FEED = "https://juju35.github.io/homeassistant-projects/releases.xml";
export const PREFIX = "What's new: ";

const unesc = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const tag = (xml, t) => (new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`).exec(xml)?.[1] ?? "");

/** Entries of the Atom feed: { title, url, date, html }. */
export function entries(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    title: unesc(tag(e, "title")),
    url: unesc(/<link[^>]*href="([^"]+)"/.exec(e)?.[1] ?? ""),
    date: tag(e, "updated").slice(0, 10),
    html: unesc(tag(e, "content")),
  }));
}

/** Feature releases dated after `since` (YYYY-MM-DD), one per project (its newest version, the biggest of its
 *  releases for the headline), bigger releases first, then newest. */
export function pick(items, since) {
  const byProject = new Map();
  for (const i of items) {
    if (!(i.date > since) || !isNotable(i.html) || /iptv/i.test(i.title + i.url)) continue;
    const name = i.title.replace(/\s+\S+$/, "");
    const r = { ...i, name, version: i.title.split(" ").pop(), major: isMajorRelease(i.title.split(" ").pop(), i.html), n: featureCount(i.html) };
    const p = byProject.get(name);
    if (!p) { byProject.set(name, { ...r, latest: r, releases: 1, total: r.n }); continue; }
    p.releases += 1;
    p.total += r.n;
    if (r.date > p.latest.date) p.latest = r;
    if (Number(r.major) * 100 + r.n > Number(p.major) * 100 + p.n) Object.assign(p, { html: r.html, major: r.major, n: r.n });
    p.major ||= r.major;
  }
  return [...byProject.values()].sort(
    (a, b) => Number(b.major) - Number(a.major) || b.total - a.total || b.latest.date.localeCompare(a.latest.date),
  );
}

/** A short line: the first sentence of the headline, at most `max` characters. */
export function short(html, max = 90) {
  const h = headline(html, 300).split(/(?<=[.!?])\s|;\s| — /)[0].replace(/[.:]$/, "");
  return h.length > max ? `${h.slice(0, max - 1).replace(/[\s,.;:–-]+\S*$/, "")}…` : h;
}

const day = (d) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const title = (today) => `${PREFIX}${day(today)}`;

const SITE = "https://juju35.github.io/homeassistant-projects";
const KIND = { card: "card", integration: "integration", theme: "theme" };

/** Projects added to projects.yaml since `since`: the file at the last commit before that day vs now. */
export function newProjects(since) {
  const now = yaml.load(readFileSync("src/data/projects.yaml", "utf8"));
  try {
    const rev = execFileSync("git", ["rev-list", "-1", `--before=${since}T00:00:00Z`, "HEAD"], { encoding: "utf8" }).trim();
    if (!rev) return [];
    const old = yaml.load(execFileSync("git", ["show", `${rev}:src/data/projects.yaml`], { encoding: "utf8" }));
    return added(old, now).filter((p) => !/iptv/i.test(p.slug));
  } catch {
    return [];
  }
}

/** The digest: new projects first (name, kind, tagline), then one line per updated project. */
export function body(items, since, fresh = []) {
  const isNew = new Set(fresh.map((p) => p.title));
  const updated = items.filter((i) => !isNew.has(i.name));
  const counts = [
    fresh.length && `${fresh.length} new project${fresh.length > 1 ? "s" : ""}`,
    updated.length && `${updated.length} updated project${updated.length > 1 ? "s" : ""}`,
  ].filter(Boolean);
  const out = [`${counts.join(" and ")} since ${day(since)}.`, ""];
  if (fresh.length) {
    out.push("## 🆕 New projects", "");
    for (const p of fresh)
      out.push(`**[${p.title}](${SITE}/projects/${p.slug}/)** · ${KIND[p.kind] ?? "project"}${p.wip ? " · beta" : ""}`, p.tagline, "");
  }
  if (updated.length) {
    out.push("## ✨ Updated", "");
    for (const i of updated) {
      const extra = i.total - 1;
      out.push(`- **[${i.name} ${i.latest.version}](${i.latest.url})**: ${short(i.html, 80)}${extra > 0 ? ` (+${extra} more)` : ""}`);
    }
    out.push("");
  }
  out.push(
    "---",
    "Update from **Settings → Marketplace** · every version on the [project site](https://juju35.github.io/homeassistant-projects/) · " +
      "questions in [Q&A](https://github.com/juju35/homeassistant-projects/discussions/categories/q-a)",
  );
  return out.join("\n");
}

const gql = (query, vars) => {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) args.push("-F", `${k}=${v}`);
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8" })).data;
};

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const dry = argv.includes("--dry-run");
  const src = opt("--feed") ?? FEED;
  const xml = /^https?:/.test(src) ? await (await fetch(src)).text() : readFileSync(src, "utf8");
  const today = new Date().toISOString().slice(0, 10);

  let r;
  let since = opt("--since");
  if (!dry) {
    const [owner, name] = (process.env.GITHUB_REPOSITORY ?? "juju35/homeassistant-projects").split("/");
    r = gql(
      `query($o:String!,$n:String!){repository(owner:$o,name:$n){id discussionCategories(first:25){nodes{id name}}
        discussions(first:100,orderBy:{field:CREATED_AT,direction:DESC}){nodes{id title createdAt category{name}}}}}`,
      { o: owner, n: name },
    ).repository;
    const last = r.discussions.nodes.find((d) => d.category?.name === "Announcements" && d.title.startsWith(PREFIX));
    if (last?.title === title(today)) {
      // Today's digest already posted: rewrite it (layout change, catch-up), starting from the digest before it
      r.update = last.id;
      const prev = r.discussions.nodes.find((d) => d !== last && d.category?.name === "Announcements" && d.title.startsWith(PREFIX));
      since ??= prev?.createdAt.slice(0, 10);
    } else since ??= last?.createdAt.slice(0, 10);
  }
  since ??= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);

  const items = pick(entries(xml), since);
  const fresh = newProjects(since);
  if (!items.length && !fresh.length) return console.log(`Nothing new since ${since}`);
  const t = title(today);
  const b = body(items, since, fresh);
  if (dry) return console.log(`# ${t}\n\n${b}`);
  if (r.update) {
    const u = gql(
      `mutation($d:ID!,$b:String!){updateDiscussion(input:{discussionId:$d,body:$b}){discussion{url}}}`,
      { d: r.update, b },
    ).updateDiscussion.discussion;
    return console.log(`${fresh.length} new, ${items.length} updated: ${u.url}`);
  }
  const cat = r.discussionCategories.nodes.find((c) => c.name === "Announcements");
  if (!cat) throw new Error("No « Announcements » category in the Discussions");
  const d = gql(
    `mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{url}}}`,
    { r: r.id, c: cat.id, t, b },
  ).createDiscussion.discussion;
  console.log(`${fresh.length} new, ${items.length} updated: ${d.url}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
