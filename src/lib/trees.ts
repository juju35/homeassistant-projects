// The files of each project's repository, with the hash git gives to their content: one small git request per repository
// (its last commit, without the content of the files) tells which captures exist and which ones changed since the last
// build, instead of asking for each of them. The GitHub API and its quota aren't used.
// When GitHub doesn't answer, the list of the former build is used: the site then shows that project as it was.
// Plain module, no Astro import: unit-tested with `node --test` (test/trees.test.mjs).
import { execFile } from "node:child_process";
import { rmSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { recall, remember } from "./build-cache.ts";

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
  slug: string;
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

// The clones (without content) stay until the end of the build, for gitFile()
const clones = new Map<string, string>();
process.on("exit", () => clones.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

async function read(slug: string): Promise<Tree> {
  const dir = await mkdtemp(join(tmpdir(), "hp-tree-"));
  try {
    await run("git", ["clone", "-q", "--bare", "--depth", "1", "--branch", "main", "--filter=blob:none", `https://github.com/${OWNER}/${slug}.git`, dir],
      { timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    const git = async (...args: string[]) => (await run("git", ["-C", dir, ...args], { maxBuffer: 64 * 1024 * 1024 })).stdout;
    const tree = { commit: (await git("rev-parse", "HEAD")).trim(), files: parseTree(await git("ls-tree", "-r", "-z", "HEAD")) };
    clones.set(slug, dir);
    return tree;
  } catch (e) {
    await rm(dir, { recursive: true, force: true });
    throw e;
  }
}

/** `job` again after a failure, `attempts` times in all, with a pause doubled each time. */
export async function retried<T>(job: () => Promise<T>, attempts = 4, delay = 2000): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await job();
    } catch (e) {
      if (i >= attempts) throw e;
      await new Promise((r) => setTimeout(r, delay * 2 ** (i - 1)));
    }
  }
}

/** The content of a file, asked to github.com with git: the way round when raw.githubusercontent.com is down. */
export async function gitFile({ slug, hash }: Blob): Promise<Buffer> {
  const dir = clones.get(slug);
  if (!dir) throw new Error(`${slug} isn't cloned`);
  return retried(() => limited(async () =>
    (await run("git", ["-C", dir, "cat-file", "blob", hash], { encoding: "buffer", maxBuffer: 256 * 1024 * 1024, timeout: 60_000 })).stdout), 3);
}

const LIMIT = 12;
const queue: (() => void)[] = [];
let running = 0;
async function limited<T>(job: () => Promise<T>): Promise<T> {
  if (running >= LIMIT) await new Promise<void>((r) => queue.push(r));
  else running++;
  try {
    return await job();
  } finally {
    // The place goes straight to the next one waiting
    const next = queue.shift();
    if (next) next();
    else running--;
  }
}

// Once a repository has failed all its attempts, the next ones with a former list get a single one
let down = false;

/** The files of a repository now, those of the former build when it can't be listed, or `null` without either. */
export async function load(slug: string, list: (slug: string) => Promise<Tree> = (s) => retried(() => limited(() => read(s)), down && recall(`tree/${s}`) ? 1 : 4)): Promise<Tree | null> {
  const key = `tree/${slug}`;
  try {
    const tree = await list(slug);
    remember(key, [tree.commit, Object.fromEntries(tree.files)]);
    return tree;
  } catch (e) {
    const last = recall<[string, Record<string, string>]>(key);
    if (last) down = true;
    const reason = String((e as Error).message).split("\n")[0];
    console.warn(`[trees] ${slug}: its files could not be listed (${reason}), ${last ? "those of the last build are used" : "they are asked for one by one"}`);
    return last ? { commit: last[0], files: new Map(Object.entries(last[1])) } : null;
  }
}

const trees = new Map<string, Promise<Tree | null>>();

/** The file behind a raw.githubusercontent.com address: `null` when it doesn't exist, `undefined` when it isn't known. */
export async function blobOf(url: string, treeOf: (slug: string) => Promise<Tree | null> = (s) => load(s)): Promise<Blob | null | undefined> {
  const m = RAW.exec(url);
  if (!m) return undefined;
  const [, slug, path] = m;
  if (!trees.has(slug)) trees.set(slug, treeOf(slug));
  const tree = await trees.get(slug)!;
  if (!tree) return undefined;
  const hash = tree.files.get(decodeURIComponent(path));
  return hash ? { hash, slug, url: `https://raw.githubusercontent.com/${OWNER}/${slug}/${tree.commit}/${path}` } : null;
}
