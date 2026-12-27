// What a build remembers for the next one, beside the re-encoded captures (optimize.ts), in the folder deploy.yml keeps
// between runs: the size and the encodings of each capture by the hash of its content (trees.ts), and the share pictures.
// The integration of astro.config.mjs writes the index at the end of the build, with only what this build used.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const CACHE_DIR = join(process.cwd(), "node_modules", ".cache", "hp-images");
type Index = Record<string, unknown>;

/** Shared with astro.config.mjs: `used` files are copied to `dist/img/`, `kept` ones only stay in the cache. */
const state: { used: Set<string>; kept: Set<string>; index: Index } = ((globalThis as any).__hpCache ??= {
  used: new Set<string>(), kept: new Set<string>(), index: {},
});
export const { used, kept } = state;

let before: Index | undefined;
function previous(): Index {
  if (!before) {
    try {
      before = JSON.parse(readFileSync(join(CACHE_DIR, "index.json"), "utf8")) as Index;
    } catch {
      before = {}; // first build, or an unreadable index: everything is read again
    }
  }
  return before;
}

export function recall<T>(key: string): T | undefined {
  const value = state.index[key] ?? previous()[key];
  if (value !== undefined) state.index[key] = value;
  return value as T | undefined;
}
export function remember(key: string, value: unknown) {
  state.index[key] = value;
}
export const cached = (file: string) => existsSync(join(CACHE_DIR, file));
