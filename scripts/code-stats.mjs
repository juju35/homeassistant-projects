// Code statistics of the projects listed in projects.yaml, written to src/data/code-stats.json for the stats page.
//
//   node scripts/code-stats.mjs [out.json]
//
// Needs git and cloc (apt install cloc / npm i -g cloc). Each repo is shallow-cloned without its pictures
// (sparse checkout), then cloc counts the lines of every file, blank lines and comments excluded. Third-party and
// generated files are left out: node_modules, dist, build, vendor, the Leaflet/MapLibre copies, *.min.js, lockfiles.
// Archived repos are never listed in projects.yaml, so they are never counted.
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { load } from "js-yaml";
import { category } from "../src/lib/code-stats.mjs";

const run = promisify(execFile);
const OWNER = "juju35";
const OUT = process.argv[2] ?? "src/data/code-stats.json";
const JOBS = 6;
const EXCLUDE_DIRS = "node_modules,dist,build,vendor,leaflet,maplibre,coverage,.git";
const NOT_FILES = String.raw`(\.min\.js|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$`;
const PICTURES = ["png", "gif", "jpg", "jpeg", "webp", "mp4", "webm", "ico", "woff", "woff2", "ttf"];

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
      rows.push(await count(slug, root).catch(() => count(slug, root)));
      process.stdout.write(".");
    }
  }),
);
await rm(root, { recursive: true, force: true });
rows.sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug));
await writeFile(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), projects: rows }, null, 1) + "\n");
console.log(`\n${rows.length} projects, ${rows.reduce((s, r) => s + r.lines, 0)} lines → ${OUT}`);
