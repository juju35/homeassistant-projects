import { defineConfig } from "astro/config";
import { copyFile, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDist } from "./src/lib/dist-check.mjs";
import { spriteDist } from "./src/lib/svg-sprite.mjs";

// The screenshots re-encoded during the build (src/lib/optimize.ts) are copied from its cache to dist/img/.
const CACHE_DIR = join(process.cwd(), "node_modules", ".cache", "hp-images");
const optimizedImages = {
  name: "optimized-images",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      // Filled by src/lib/build-cache.ts
      const { used, kept, index } = globalThis.__hpCache ?? { used: new Set() };
      if (!used.size) return;
      const out = join(fileURLToPath(dir), "img");
      await mkdir(out, { recursive: true });
      await Promise.all([...used].map((f) => copyFile(join(CACHE_DIR, f), join(out, f))));
      // Forget the encodings of captures that changed or left the site
      for (const f of await readdir(CACHE_DIR)) if (/\.(webp|png|tmp)$/.test(f) && !used.has(f) && !kept.has(f)) await rm(join(CACHE_DIR, f), { force: true });
      await writeFile(join(CACHE_DIR, "index.json"), JSON.stringify(index));
      logger.info(`${used.size} optimized images copied to img/`);
    },
  },
};

// Repeated inline SVG drawings (icons, the Marketplace chip) written once per page as a sprite (src/lib/svg-sprite.mjs).
const svgSprite = {
  name: "svg-sprite",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const saved = await spriteDist(fileURLToPath(dir));
      logger.info(`repeated SVG drawings moved to sprites: ${Math.round(saved / 1024)} KiB saved`);
    },
  },
};

// Last step of the build: no page with an id twice, no page mentioning IPTV (src/lib/dist-check.mjs).
const distChecks = {
  name: "dist-checks",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const problems = await checkDist(fileURLToPath(dir));
      if (problems.length) {
        for (const p of problems) logger.error(p);
        throw new Error(`${problems.length} problem(s) in the built pages, see above: nothing is deployed.`);
      }
      logger.info("built pages checked: unique ids, no IPTV mention");
    },
  },
};

// Former names of renamed repositories: their old project pages redirect to the new ones.
const renamed = {
  "ha-zoraxy": "ha-reverse-proxy",
  "ha-dockhand-card": "ha-docker-card",
  "ha-freebox-card": "ha-internet-box-card",
  "ha-ugreen-nas-card": "ha-nas-card",
  "ha-hp-printer-card": "ha-printer-scanner-card",
  "ha-printer-card": "ha-printer-scanner-card",
  "ha-home-connect-card": "ha-smart-appliance-card",
  "ha-roborock-card": "ha-vacuum-card",
  "ha-switch": "ha-switch-card",
  "ha-hacs-refresh": "ha-system-hub",
  "ha-github-card": "ha-github",
  "ha-renault-card": "ha-vehicle-card",
  "ha-home-camera-card": "ha-camera",
  // Archived projects, now modules of System Hub: no longer listed, their old pages lead to System Hub
  "ha-automation-monitor-card": "ha-system-hub",
  "ha-system-monitor-card": "ha-system-hub",
  "ha-marketplace-refresh": "ha-system-hub",
  "ha-integration-watchdog": "ha-system-hub",
  "ha-battery-monitor": "ha-system-hub",
  "ha-git-sync": "ha-system-hub",
  "ha-orphan-entities": "ha-system-hub",
};

export default defineConfig({
  site: "https://juju35.github.io",
  base: "/homeassistant-projects",
  trailingSlash: "always",
  // Pages wait for the network more than they compute: a few at a time
  build: { concurrency: 4 },
  redirects: Object.fromEntries(Object.entries(renamed).map(([o, n]) => [`/projects/${o}/`, `/homeassistant-projects/projects/${n}/`])),
  integrations: [optimizedImages, svgSprite, distChecks],
});
