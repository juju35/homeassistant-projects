// The files read from the repositories at build time, in spite of GitHub's passing failures (503, rate limits):
// 1. a text already read with the same content comes from the cache of the former build (build-cache.ts), without a request;
// 2. a new one is asked to raw.githubusercontent.com, at the commit listed by trees.ts, with retries;
// 3. when that host fails, git gives it from github.com, another service.
// Only a file none of them can give stops the build, as before (sources.ts).
// Plain module, no Astro import: unit-tested with `node --test` (test/files.test.mjs).
import { recall, remember } from "./build-cache.ts";
import { fetchSource, type SourceOptions } from "./sources.ts";
import { blobOf, gitFile, type Blob } from "./trees.ts";

interface FileOptions extends Pick<SourceOptions, "what" | "optional" | "tolerant" | "init" | "delay" | "fetchImpl"> {
  /** Replaced by the tests. */
  find?: (url: string) => Promise<Blob | null | undefined>;
  viaGit?: (blob: Blob) => Promise<Buffer>;
}

// Once raw.githubusercontent.com has failed a file that git gave, it gets a single try before git
let rawDown = false;

/** The content of a repository's file; `null` when it is `optional` and doesn't exist (or `tolerant` and out of reach). */
export async function fetchFile(url: string, { find = blobOf, viaGit = gitFile, ...opts }: FileOptions): Promise<Buffer | null> {
  const blob = await find(url);
  if (blob === null && opts.optional) return null;
  const read = async (address: string, more: Partial<SourceOptions> = {}) => {
    const res = await fetchSource(address, { ...opts, ...more });
    return res && Buffer.from(await res.arrayBuffer());
  };
  if (!blob) return read(url);
  try {
    return await read(blob.url, { attempts: rawDown ? 1 : 3, tolerant: false, optional: false });
  } catch (e) {
    try {
      const content = await viaGit(blob);
      rawDown = true;
      console.warn(`[files] ${opts.what}: read with git, raw.githubusercontent.com doesn't answer`);
      return content;
    } catch {
      if (!opts.tolerant) throw e;
      console.warn(`[files] ${(e as Error).message}`);
      return null;
    }
  }
}

/** The same for a text, kept for the next builds. */
export async function fetchText(url: string, opts: FileOptions): Promise<string | null> {
  const blob = await (opts.find ?? blobOf)(url);
  const key = blob && `text/${blob.hash}`;
  const known = key ? recall<string>(key) : undefined;
  if (known !== undefined) return known;
  const content = await fetchFile(url, opts);
  if (content === null) return null;
  const text = content.toString("utf8");
  if (key) remember(key, text);
  return text;
}
