// Code statistics of the projects listed in projects.yaml, written to src/data/code-stats.json for the stats page.
//
//   node scripts/code-stats.mjs [out.json]
//
// Needs git and cloc (apt install cloc / npm i -g cloc). Each repo is shallow-cloned without its pictures
// (sparse checkout), then cloc counts the lines of every file, blank lines and comments excluded. Third-party and
// generated files are left out: node_modules, dist, build, vendor, the Leaflet/MapLibre copies, *.min.js, lockfiles.
// A repo whose last commit was already counted, with the same rules, isn't cloned again: its row comes from
// node_modules/.cache/hp-images/code-stats.json, which deploy.yml keeps between runs. A repo that GitHub doesn't give
// after a few tries keeps its last known row.
// Archived repos are never listed in projects.yaml, so they are never counted.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { load } from "js-yaml";
import { category } from "../src/lib/code-stats.mjs";

const run = promisify(execFile);
const OWNER = "juju35";
const OUT = process.argv[2] ?? "src/data/code-stats.json";
const CACHE = "node_modules/.cache/hp-images/code-stats.json";
const JOBS = 12;
const EXCLUDE_DIRS = "node_modules,dist,build,vendor,leaflet,maplibre,coverage,.git";
const NOT_FILES = String.raw`(\.min\.js|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$`;
const PICTURES = ["png", "gif", "jpg", "jpeg", "webp", "mp4", "webm", "ico", "woff", "woff2", "ttf"];

// The rules of the count: this script and the categories. A change to either counts everything again.
const rules = createHash("sha256");
for (const f of ["scripts/code-stats.mjs", "src/lib/code-stats.mjs"]) rules.update(await readFile(f));
const RULES = rules.digest("hex").slice(0, 16);
const before = await readFile(CACHE, "utf8").then(JSON.parse).catch(() => ({}));
const counted = {};

async function row(slug, root) {
  const { stdout } = await run("git", ["ls-remote", `https://github.com/${OWNER}/${slug}.git`, "HEAD"]);
  const key = `${RULES}/${stdout.slice(0, 40)}`;
  const known = before[slug]?.key === key ? before[slug].row : await count(slug, root);
  counted[slug] = { key, row: known };
  return known;
}

async function steady(slug, root) {
  for (let i = 0; ; i++) {
    try {
      return await row(slug, root);
    } catch (e) {
      if (i < 3) await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
      else if (before[slug]) {
        console.warn(`\n${slug}: ${String(e.message).split("\n")[0]}, its last count is kept`);
        counted[slug] = before[slug];
        return before[slug].row;
      } else throw e;
    }
  }
}

async function count(slug, root) {
  const dir = join(root, slug);
  await rm(dir, { recursive: true, force: true });
  await run("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/${OWNER}/${slug}.git`, dir]);
  await run("git", ["-C", dir, "sparse-checkout", "set", "--no-cone", "/*", ...PICTURES.map((e) => `!*.${e}`)]);
  await run("git", ["-C", dir, "checkout", "-q"]);
  const { stdout } = await run(
    "cloc",
    ["--quiet", "--json", "--by-file", "--timeout=0", `--exclude-dir=${EXCLUDE_DIRS}`, `--not-match-f=${NOT_FILES}`, "."],
    { cwd: dir, maxBuffer: 256 * 1024 * 1024 },
  );
  await rm(dir, { recursive: true, force: true });
  const start = stdout.indexOf("{");
  const end = stdout.lastIndexOf("}");
  const files = JSON.parse(start >= 0 && end >= start ? stdout.slice(start, end + 1) : "{}");
  const row = { slug, files: 0, lines: 0, comments: 0, frontend: 0, python: 0, shared: 0, i18n: 0, tests: 0, docs: 0, config: 0, languages: {} };
  for (const [file, v] of Object.entries(files)) {
    if (file === "header" || file === "SUM") continue;
    const cat = category(file.replace(/^\.\//, ""), v.language);
    row[cat] += v.code;
    row.lines += v.code;
    row.comments += v.comment;
    row.files += 1;
    if (cat === "frontend" || cat === "python" || cat === "shared") row.languages[v.language] = (row.languages[v.language] ?? 0) + v.code;
  }
  return row;
}

const data = load(await readFile("src/data/projects.yaml", "utf8"));
const slugs = data.projects.map((p) => p.slug);
const root = await mkdtemp(join(tmpdir(), "code-stats-"));
const rows = [];
let next = 0;
await Promise.all(
  Array.from({ length: JOBS }, async () => {
    while (next < slugs.length) {
      const slug = slugs[next++];
      rows.push(await steady(slug, root));
      process.stdout.write(".");
    }
  }),
);
await rm(root, { recursive: true, force: true });
await mkdir(dirname(CACHE), { recursive: true });
await writeFile(CACHE, JSON.stringify(counted));
rows.sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
await writeFile(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), projects: rows }, null, 1) + "\n");
console.log(`\n${rows.length} projects, ${rows.reduce((s, r) => s + r.lines, 0)} lines → ${OUT}`);
