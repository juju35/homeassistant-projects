// The files of each project's repository, with the hash git gives to their content: one small git request per repository
// (its last commit, without the content of the files) tells which captures exist and which ones changed since the last
// build, instead of asking for each of them. The GitHub API and its quota aren't used.
// Plain module, no Astro import: unit-tested with `node --test` (test/trees.test.mjs).
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const OWNER = "juju35";
const RAW = new RegExp(`^https://raw\\.githubusercontent\\.com/${OWNER}/([\\w.-]+)/main/([^?#]+)$`);

export interface Tree {
  commit: string;
  /** Hash of each file, by path. */
  files: Map<string, string>;
}
export interface Blob {
  hash: string;
  /** The file at that very commit: `main` may be served a few minutes late. */
  url: string;
}

/** The output of `git ls-tree -r -z`. */
export function parseTree(out: string): Map<string, string> {
  const files = new Map<string, string>();
  for (const line of out.split("\0")) {
    const m = /^\d+ blob ([0-9a-f]+)\t([\s\S]+)$/.exec(line);
    if (m) files.set(m[2], m[1]);
  }
  return files;
}

async function read(slug: string): Promise<Tree> {
  const dir = await mkdtemp(join(tmpdir(), "hp-tree-"));
  try {
    await run("git", ["clone", "-q", "--bare", "--depth", "1", "--branch", "main", "--filter=blob:none", `https://github.com/${OWNER}/${slug}.git`, dir],
      { timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    const git = async (...args: string[]) => (await run("git", ["-C", dir, ...args], { maxBuffer: 64 * 1024 * 1024 })).stdout;
    return { commit: (await git("rev-parse", "HEAD")).trim(), files: parseTree(await git("ls-tree", "-r", "-z", "HEAD")) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const LIMIT = 12;
const queue: (() => void)[] = [];
let running = 0;
async function load(slug: string): Promise<Tree | null> {
  if (running >= LIMIT) await new Promise<void>((r) => queue.push(r));
  else running++;
  try {
    return await read(slug).catch(() => read(slug));
  } catch (e) {
    console.warn(`[trees] ${slug}: its files could not be listed (${String((e as Error).message).split("\n")[0]}), they are asked for one by one`);
    return null;
  } finally {
    // The place goes straight to the next one waiting
    const next = queue.shift();
    if (next) next();
    else running--;
  }
}

const trees = new Map<string, Promise<Tree | null>>();

/** The file behind a raw.githubusercontent.com address: `null` when it doesn't exist, `undefined` when it isn't known. */
export async function blobOf(url: string, treeOf: (slug: string) => Promise<Tree | null> = load): Promise<Blob | null | undefined> {
  const m = RAW.exec(url);
  if (!m) return undefined;
  const [, slug, path] = m;
  if (!trees.has(slug)) trees.set(slug, treeOf(slug));
  const tree = await trees.get(slug)!;
  if (!tree) return undefined;
  const hash = tree.files.get(decodeURIComponent(path));
  return hash ? { hash, url: `https://raw.githubusercontent.com/${OWNER}/${slug}/${tree.commit}/${path}` } : null;
}
