#!/usr/bin/env node
// Posts the example discussions of src/data/discussions.yaml (one or more per category), once: a title already in its
// category is skipped. Run by the « Seed the discussions » workflow (GH_TOKEN with discussions: write).
//   node scripts/seed-discussions.mjs [--dry-run]
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";

export const load = (file = "src/data/discussions.yaml") => yaml.load(readFileSync(file, "utf8")).posts;

const gql = (query, vars) => {
  const args = ["api", "graphql", "-f", `query=${query}`];
  for (const [k, v] of Object.entries(vars)) args.push("-F", `${k}=${v}`);
  return JSON.parse(execFileSync("gh", args, { encoding: "utf8" })).data;
};

function main() {
  const posts = load();
  if (process.argv.includes("--dry-run")) {
    for (const p of posts) console.log(`## [${p.category}] ${p.title}\n\n${p.body}${p.answer ? `\n--- answer ---\n${p.answer}` : ""}`);
    return;
  }
  const [owner, name] = (process.env.GITHUB_REPOSITORY ?? "juju35/homeassistant-projects").split("/");
  const r = gql(
    `query($o:String!,$n:String!){repository(owner:$o,name:$n){id discussionCategories(first:25){nodes{id name}}
      discussions(first:100){nodes{title category{name}}}}}`,
    { o: owner, n: name },
  ).repository;
  const done = new Set(r.discussions.nodes.map((d) => `${d.category?.name}|${d.title}`));
  for (const p of posts) {
    const cat = r.discussionCategories.nodes.find((c) => c.name === p.category);
    if (!cat) { console.log(`skip « ${p.title} »: no category ${p.category}`); continue; }
    if (done.has(`${p.category}|${p.title}`)) { console.log(`skip « ${p.title} » (already posted)`); continue; }
    const d = gql(
      `mutation($r:ID!,$c:ID!,$t:String!,$b:String!){createDiscussion(input:{repositoryId:$r,categoryId:$c,title:$t,body:$b}){discussion{id url}}}`,
      { r: r.id, c: cat.id, t: p.title, b: p.body },
    ).createDiscussion.discussion;
    console.log(`${p.category}: ${d.url}`);
    if (p.answer) {
      const c = gql(
        `mutation($d:ID!,$b:String!){addDiscussionComment(input:{discussionId:$d,body:$b}){comment{id}}}`,
        { d: d.id, b: p.answer },
      ).addDiscussionComment.comment;
      if (p.category === "Q&A") {
        try { gql(`mutation($c:ID!){markDiscussionCommentAsAnswer(input:{id:$c}){discussion{id}}}`, { c: c.id }); }
        catch { console.log("  (answer posted, not marked)"); }
      }
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
