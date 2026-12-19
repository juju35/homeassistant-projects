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
import { featureCount, headline, isMajorRelease, isNotable } from "../src/lib/news.mjs";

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

/** Feature releases dated after `since` (YYYY-MM-DD), major ones first, then newest; at most `max`. */
export function pick(items, since, max = 30) {
  return items
    .filter((i) => i.date > since && isNotable(i.html) && !/iptv/i.test(i.title + i.url))
    .map((i) => ({ ...i, major: isMajorRelease(i.title.split(" ").pop(), i.html), n: featureCount(i.html) }))
    .sort((a, b) => Number(b.major) - Number(a.major) || b.date.localeCompare(a.date) || b.n - a.n)
    .slice(0, max);
}

const day = (d) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const title = (today) => `${PREFIX}${day(today)}`;

export function body(items, since) {
  const line = (i) => `- **[${i.title}](${i.url})**${i.major ? " ⭐" : ""}: ${headline(i.html, 160)}`;
  return [
    `New features in the Home Assistant projects since ${day(since)}. ⭐ marks the bigger releases.`,
    "",
    ...items.map(line),
    "",
    "Update them from **Settings → Marketplace**. Every version is on the [project site](https://juju35.github.io/homeassistant-projects/) " +
      "(feed: [releases.xml](https://juju35.github.io/homeassistant-projects/releases.xml)). " +
      "Questions or ideas? [Q&A](https://github.com/juju35/homeassistant-projects/discussions/categories/q-a) · " +
      "[Ideas](https://github.com/juju35/homeassistant-projects/discussions/categories/ideas).",
  ].join("\n");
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
        discussions(first:100,orderBy:{field:CREATED_AT,direction:DESC}){nodes{title createdAt category{name}}}}}`,
      { o: owner, n: name },
    ).repository;
    const last = r.discussions.nodes.find((d) => d.category?.name === "Announcements" && d.title.startsWith(PREFIX));
    if (last?.title === title(today)) return console.log("Today's digest is already posted");
    since ??= last?.createdAt.slice(0, 10);
  }
  since ??= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);

  const items = pick(entries(xml), since);
  if (!items.length) return console.log(`No feature release since ${since}`);
  const t = title(today);
  const b = body(items, since);
  if (dry) return console.log(`# ${t}\n\n${b}`);
  const cat = r.discussionCategories.nodes.find((c) => c.name === "Announcements");
  if (!cat) throw new Error("No « Announcements » category in the Discussions");
  const d = gql(
    `mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{url}}}`,
    { r: r.id, c: cat.id, t, b },
  ).createDiscussion.discussion;
  console.log(`${items.length} releases: ${d.url}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
