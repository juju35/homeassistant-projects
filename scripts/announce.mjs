#!/usr/bin/env node
// Posts one discussion per new project in the « Announcements » category of the site's GitHub Discussions.
//
//   node scripts/announce.mjs --before <git sha>       projects added to projects.yaml since that commit (push to main)
//   node scripts/announce.mjs --slugs "ha-a ha-b"      these projects (catch-up, workflow_dispatch)
//   add --dry-run to print the posts instead of creating them
//
// Needs GH_TOKEN (the workflow's token, discussions: write) and GITHUB_REPOSITORY. A project already announced (same
// title in the category) is skipped, so a re-run never posts twice. Archived repos are never in projects.yaml.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";

export const OWNER = "juju35";
export const SITE = "https://juju35.github.io/homeassistant-projects";
export const DISCUSSIONS = `https://github.com/${OWNER}/homeassistant-projects/discussions`;
const FORBIDDEN = /iptv/i;

const KIND = { card: "card", integration: "integration", theme: "theme" };
const MARKET = { card: "plugin", integration: "integration", theme: "theme" };

export const slugsOf = (doc) => (doc?.projects ?? []).map((p) => p.slug);
/** Projects of `now` missing from `before` (their order in projects.yaml). */
export const added = (before, now) => {
  const old = new Set(slugsOf(before));
  return (now?.projects ?? []).filter((p) => !old.has(p.slug));
};

export const title = (p) => `New ${KIND[p.kind] ?? "project"}: ${p.title}`;

export function body(p) {
  const repo = `https://github.com/${OWNER}/${p.slug}`;
  const market = `https://my.home-assistant.io/redirect/marketplace_repository/?owner=${OWNER}&repository=${p.slug}&category=${MARKET[p.kind] ?? "plugin"}`;
  const lines = [`**${p.title}** — ${p.tagline}`, ""];
  if (p.wip) lines.push("> [!NOTE]", "> Beta: still being built, feedback welcome.", "");
  if (p.hero?.src) lines.push(`![${p.title}](https://raw.githubusercontent.com/${OWNER}/${p.slug}/main/screenshots/${p.hero.src})`, "");
  if (p.summary) lines.push(p.summary.trim(), "");
  for (const h of p.highlights ?? []) lines.push(`- ${h}`);
  if (p.highlights?.length) lines.push("");
  lines.push(
    `📖 [Project page](${SITE}/projects/${p.slug}/) · 💻 [GitHub](${repo}) · 🛒 [Add to the Marketplace](${market})`,
    "",
    p.issues === false
      ? `Questions, ideas or a bug with ${p.title}? Reply here or open a [Q&A](${DISCUSSIONS}/categories/q-a) discussion.`
      : `Questions or ideas about ${p.title}? Reply here or open a [Q&A](${DISCUSSIONS}/categories/q-a) discussion; bugs go to the [issues](${repo}/issues/new/choose).`,
  );
  const text = lines.join("\n");
  if (FORBIDDEN.test(text) || FORBIDDEN.test(p.slug)) throw new Error(`${p.slug}: never announce IPTV`);
  return text;
}

const gql = (query, vars) => {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) args.push("-F", `${k}=${v}`);
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8" })).data;
};

function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : undefined);
  const dry = argv.includes("--dry-run");
  const now = yaml.load(readFileSync("src/data/projects.yaml", "utf8"));
  let list;
  if (opt("--slugs")) {
    const want = opt("--slugs").split(/[\s,]+/).filter(Boolean);
    list = want.map((s) => now.projects.find((p) => p.slug === s) ?? (() => { throw new Error(`unknown slug ${s}`); })());
  } else if (opt("--before")) {
    let old = { projects: [] };
    try {
      old = yaml.load(execFileSync("git", ["show", `${opt("--before")}:src/data/projects.yaml`], { encoding: "utf8" }));
    } catch {
      console.log("No previous projects.yaml: nothing to announce");
      return;
    }
    list = added(old, now);
  } else throw new Error("--before <sha> or --slugs <list>");
  if (!list.length) return console.log("No new project");
  if (dry) {
    for (const p of list) console.log(`# ${title(p)}\n\n${body(p)}\n`);
    return;
  }
  const [owner, name] = (process.env.GITHUB_REPOSITORY ?? `${OWNER}/homeassistant-projects`).split("/");
  const r = gql(
    `query($o:String!,$n:String!){repository(owner:$o,name:$n){id discussionCategories(first:25){nodes{id name}}
      discussions(first:100,orderBy:{field:CREATED_AT,direction:DESC}){nodes{title category{name}}}}}`,
    { o: owner, n: name },
  ).repository;
  const cat = r.discussionCategories.nodes.find((c) => c.name === "Announcements");
  if (!cat) throw new Error("No « Announcements » category in the Discussions");
  const done = new Set(r.discussions.nodes.filter((d) => d.category?.name === "Announcements").map((d) => d.title));
  for (const p of list) {
    const t = title(p);
    if (done.has(t)) { console.log(`skip ${p.slug} (already announced)`); continue; }
    const d = gql(
      `mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{url}}}`,
      { r: r.id, c: cat.id, t, b: body(p) },
    ).createDiscussion.discussion;
    console.log(`${p.slug}: ${d.url}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
