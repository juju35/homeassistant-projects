// Rendering check of the built site in WebKit (Safari's engine): a few representative pages, light and dark,
// desktop and phone. Fails on a script error, a broken same-site request or a page wider than the screen, and
// saves full-page captures to visual/ (uploaded as a workflow artifact, to look at Safari's rendering of a PR).
// Pixel references aren't compared: the content changes every day with the projects' READMEs and releases.
// Usage: node scripts/visual.mjs [dist]   (BROWSER=chromium to run it where WebKit isn't installed)
import { createServer } from "node:http";
import { readFile, mkdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import * as pw from "playwright";

const BASE = "/homeassistant-projects";
const dist = process.argv[2] ?? "dist";
const out = "visual";
const PAGES = [
  ["home", "/"],
  ["catalog", "/catalog/"],
  ["get-started", "/get-started/"],
  ["news", "/news/"],
  ["brands", "/brands/"],
  ["contributing", "/contributing/"],
  ["roadmap", "/roadmap/"],
  ["stats", "/stats/"],
  ["weather-card", "/projects/ha-weather-card/"],
  ["tapo", "/projects/ha-tapo/"],
  ["manual", "/projects/ha-energy-hub/manual/panel-tour/"],
  ["404", "/404.html"],
];
const VIEWPORTS = [
  ["desktop", { viewport: { width: 1280, height: 800 } }],
  ["phone", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml",
  ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".json": "application/json",
  ".woff2": "font/woff2", ".woff": "font/woff", ".xml": "application/xml", ".webmanifest": "application/manifest+json" };

const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!path.startsWith(BASE)) return res.writeHead(404).end();
  let file = join(dist, path.slice(BASE.length));
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

const engine = process.env.BROWSER ?? "webkit";
const browser = await pw[engine].launch(
  process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {},
);
await mkdir(out, { recursive: true });
const problems = [];

// Each screen and theme in a context of its own, side by side
await Promise.all(VIEWPORTS.flatMap(([vpName, vp]) =>
  ["light", "dark"].map(async (scheme) => {
    const context = await browser.newContext({ ...vp, colorScheme: scheme });
    for (const [name, path] of PAGES) {
      const page = await context.newPage();
      const where = `${name} ${vpName} ${scheme}`;
      page.on("pageerror", (e) => problems.push(`${where}: script error ${e.message}`));
      page.on("response", (r) => {
        if (r.url().startsWith(origin) && r.status() >= 400 && !r.url().endsWith("/404.html"))
          problems.push(`${where}: ${r.status()} ${r.url().slice(origin.length)}`);
      });
      // Record clipboard writes without changing the system clipboard or requiring browser permissions.
      const checkPrompt = name === "weather-card" && vpName === "desktop" && scheme === "light";
      if (checkPrompt) {
        await page.addInitScript(() => {
          window.clipboardWrites = [];
          Object.defineProperty(navigator, "clipboard", { value: {
            writeText: async (text) => { window.clipboardWrites.push(text); },
          } });
        });
      }
      await page.goto(origin + BASE + path, { waitUntil: "load" });
      if (checkPrompt) {
        const prompt = page.locator(".askai .prompt");
        await prompt.locator("summary").click();
        const expected = await prompt.locator("pre").textContent();
        await prompt.getByRole("button", { name: "Copy", exact: true }).click();
        const writes = await page.evaluate(() => window.clipboardWrites);
        if (!expected?.trim() || writes.length !== 1 || writes[0] !== expected) {
          problems.push(`${where}: Copy must write only the full AI prompt, once`);
        }
        await prompt.locator("summary").click();
      }
      await page.evaluate(() => document.fonts.ready);
      // The cabinet follows the scroll beside the projects, never over the packs under them (WebKit and sticky grid items)
      if (name === "catalog" && vpName === "desktop") {
        await page.setViewportSize({ width: 1280, height: 1000 });
        const over = await page.evaluate(async () => {
          const box = (s) => document.querySelector(s).getBoundingClientRect();
          let over = 0;
          for (let y = 0; y < document.documentElement.scrollHeight; y += 100) {
            scrollTo({ top: y, behavior: "instant" });
            await new Promise((r) => requestAnimationFrame(r));
            over = Math.max(over, box(".cabinet").bottom - box(".packs").top);
          }
          scrollTo({ top: 0, behavior: "instant" });
          return Math.round(over);
        });
        if (over > 0) problems.push(`${where}: the cabinet covers the packs by ${over}px`);
        await page.setViewportSize(vp.viewport);
        // The order chosen in a drawer stays in the next one, and really sorts it
        await page.locator('[data-drawer="energy"]').click();
        await page.locator("#sort").selectOption("popular");
        await page.locator("#next").click();
        const kept = await page.evaluate(() => {
          const n = [...document.querySelectorAll(".project")].filter((x) => !x.hidden).map((x) => x.dataset.stars * 1e9 + Number(x.dataset.dl));
          return document.querySelector("#sort").value === "popular" && n.every((x, i) => !i || n[i - 1] >= x);
        });
        if (!kept) problems.push(`${where}: the popular order is lost from one drawer to the next`);
        await page.goto(origin + BASE + path, { waitUntil: "load" });
      }
      const { scroll, width, height } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        width: window.innerWidth,
        height: document.documentElement.scrollHeight,
      }));
      if (scroll > width + 1) problems.push(`${where}: ${scroll}px wide for a ${width}px screen`);
      // WebKit can't capture more than 32,767 device pixels high: the long catalog is cut there
      const max = Math.floor(32_000 / (vp.deviceScaleFactor ?? 1));
      await page.screenshot({
        path: `${out}/${name}-${vpName}-${scheme}.png`,
        fullPage: true,
        clip: { x: 0, y: 0, width, height: Math.min(height, max) },
      });
      await page.close();
    }
    await context.close();
  }),
));

await browser.close();
server.close();
console.log(`${PAGES.length * VIEWPORTS.length * 2} renders in ${engine}, captures in ${out}/`);
if (problems.length) {
  console.error(`${problems.length} problems:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
