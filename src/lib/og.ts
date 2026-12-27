// Share pictures (Open Graph, 1200×630) and home screen icons, drawn at build time from the projects' data with
// satori (layout → SVG) and resvg (SVG → PNG), so they follow every new project, icon or accent by themselves.
import { readFileSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { icon, kindLabel, categories, projects, shotUrl, type Project } from "./projects";
import { kindCounts } from "./kinds";
import { roomOf } from "./rooms";
import { CACHE_DIR, cached, kept } from "./build-cache";
import { source } from "./optimize";
import { blobOf } from "./trees";

const require = createRequire(import.meta.url);
const font = (w: number) => readFileSync(require.resolve(`@fontsource/roboto/files/roboto-latin-${w}-normal.woff`));
const FONTS = [400, 500, 700].map((weight) => ({ name: "Roboto", data: font(weight), weight: weight as 400 | 500 | 700, style: "normal" as const }));

export const OG = { width: 1200, height: 630 };
const HA = "#41bdf5";
// The ha-neutral palette of the ha-* cards' charter (light theme), as in global.css
const CARD_BG = "#ffffff";

// color-mix(in srgb, a p%, b) for #rrggbb colours (satori and resvg know no color-mix)
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, p: number, b: string) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v * p / 100 + y[i] * (1 - p / 100)).toString(16).padStart(2, "0")).join("")}`;
};

// Tiny hyperscript for satori's element objects
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]): Node => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children },
});
const mdi = (name: string, size: number, color: string): Node => ({
  type: "svg",
  props: {
    width: size, height: size, viewBox: "0 0 24 24",
    children: { type: "path", props: { d: icon(name), fill: color } },
  },
});
// The round tinted pastille of the cards' headers (on a card-coloured disc when it sits on a sky)
const pastille = (name: string, color: string, size: number, on = "transparent") =>
  h("div", { width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center", flex: "none",
    background: on === "transparent" ? `${color}29` : mix(color, 16, on) },
    mdi(name, Math.round(size * 0.57), color));

const png = async (node: Node, width: number, height: number) => {
  const svg = await satori(node as never, { width, height, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
};

// The hero screenshot, with its size, or nothing if it can't be read (the picture is drawn without it)
async function hero(p: Project) {
  if (!p.hero) return null;
  try {
    const buf = await source(shotUrl(p, p.hero.src));
    if (!buf) return null;
    // PNG: width and height are in the IHDR chunk; GIF: in the logical screen descriptor
    const [w, ht] = buf.toString("ascii", 1, 4) === "PNG" ? [buf.readUInt32BE(16), buf.readUInt32BE(20)]
      : buf.toString("ascii", 0, 3) === "GIF" ? [buf.readUInt16LE(6), buf.readUInt16LE(8)] : [0, 0];
    if (!w || !ht) return null;
    return { data: buf, w, h: ht };
  } catch {
    return null;
  }
}

// The pictures show what the page opens on (light theme): the house for the site, for a project the room of the house
// where its category lives (lib/rooms.ts), its capture hung in front. Few words, large: they are seen as small thumbnails.
const NAVY = "#062464";
const WALL = "#40597c";
const SLAB = "#c98a4c";
const uri = (type: string, data: Buffer | string) => `data:image/${type};base64,${Buffer.from(data).toString("base64")}`;
const img = (src: string, width: number, height: number, style: Record<string, unknown> = {}): Node => ({ type: "img", props: { src, width, height, style: { position: "absolute", ...style } } });
const svg = (width: number, height: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;

// Colours and repeating pattern of each room's wallpaper, by day (styles/rooms.css)
const PAPER: Record<string, [string, string]> = {
  attic: ["#f3dfc3", '<pattern id="w" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M0 0h2v64h-2z" fill="#784614" opacity=".13"/></pattern>'],
  upstairs: ["#d9e6f7", '<pattern id="w" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="17" cy="17" r="3" fill="#fff" opacity=".45"/></pattern>'],
  living: ["#f6e6d8", '<pattern id="w" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 0h22v44h-22z" fill="#fff" opacity=".32"/></pattern>'],
  kitchen: ["#dcefe6", '<pattern id="w" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M0 1h46M1 0v46" stroke="#fff" stroke-width="2" opacity=".5"/></pattern>'],
  cellar: ["#d5d8de", '<pattern id="w" width="60" height="56" patternUnits="userSpaceOnUse"><path d="M0 1h60M0 29h60M1 0v29M31 29v27" stroke="#000" stroke-width="2" opacity=".08"/></pattern>'],
  workshop: ["#f4efe4", '<pattern id="w" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0h30v9h-30z" fill="#22386b" opacity=".09"/></pattern>'],
};
// The classes of the rooms' pictures (styles/rooms.css), which resvg can't read from the page
const DAY = "<style>.h-night{display:none}.h-glow{opacity:.25}.h-wall{fill:#40597c}.h-sky{fill:#aedafe}.h-hill{fill:#8ccf6b}.h-hill2{fill:#5ba83f}text{font-family:Roboto,Arial,sans-serif}</style>";
const rendered = new Map<string, string>();
/** A room furnished, `width` × `height`, its picture along the bottom: rendered once, whatever the number of projects. */
function room(id: string, width: number, height: number) {
  const key = `${id}-${width}-${height}`;
  if (!rendered.has(key)) {
    const [color, pattern] = PAPER[id];
    const wall = new Resvg(svg(width, height, `<defs>${pattern}</defs><path d="M0 0h${width}v${height}H0z" fill="${color}"/><path d="M0 0h${width}v${height}H0z" fill="url(#w)"/>`)).render().asPng();
    const h2 = Math.round((width * 280) / 1092);
    const layer = (suffix: string) => {
      const art = readFileSync(`src/assets/house/${id}${suffix}.svg`, "utf8").replace(/<svg([^>]*)>/, `<svg$1 width="${width}" height="${h2}">${DAY}`);
      return `<image x="0" y="${height - h2}" width="${width}" height="${h2}" href="${uri("png", new Resvg(art, { fitTo: { mode: "width", value: width } }).render().asPng())}"/>`;
    };
    rendered.set(key, uri("png", new Resvg(svg(width, height, `<image width="${width}" height="${height}" href="${uri("png", wall)}"/>${layer("")}${layer("-lit")}`)).render().asPng()));
  }
  return rendered.get(key)!;
}
const page = (background: string, ...nodes: Node[]) =>
  png(h("div", { position: "relative", width: OG.width, height: OG.height, fontFamily: "Roboto", background }, ...nodes), OG.width, OG.height);
const box = (left: number, top: number, width: number, height: number, background: string, style: Record<string, unknown> = {}) => h("div", { position: "absolute", left, top, width, height, background, ...style });

// The banner's lettering, in the colour of the place
const lettering = (color: string) => uri("svg+xml", readFileSync("src/assets/banner-name.svg", "utf8").replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${color}"`));

// The roof of the house, wider than the picture, with its panels, its chimney and the sun
const ROOF = 338;
const roof = () => {
  const panels = [0, 62, 124, 186].map((x) => `<g transform="translate(${x} 0)"><rect width="57" height="40" rx="3" fill="#163a86" stroke="#c3ccd6" stroke-width="2"/><path d="M14.5 2v36M28.5 2v36M42.5 2v36M2 13.5h53M2 26.5h53" stroke="#7fa8f0" stroke-width="1.2"/></g>`).join("");
  const side = `<g transform="translate(96 253) rotate(-26.5)">${panels}</g>`;
  return svg(OG.width, ROOF, `<defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="#c8674a"/><stop offset="1" stop-color="#8f3d27"/></linearGradient>
    <pattern id="t" width="34" height="26" patternUnits="userSpaceOnUse"><path d="M0 0v7a17 15 0 0 0 34 0V0M-17 13v7a17 15 0 0 0 34 0v-7M17 13v7a17 15 0 0 0 34 0v-7" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2"/></pattern>
    <pattern id="k" width="26" height="20" patternUnits="userSpaceOnUse"><path d="M0 0h26M0 10h26M8 0v10M21 10v10" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/></pattern></defs>
    <radialGradient id="g"><stop stop-color="#fff3c0" stop-opacity=".95"/><stop offset=".3" stop-color="#ffe28a" stop-opacity=".6"/><stop offset=".6" stop-color="#ffe9b0" stop-opacity=".25"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient>
    <radialGradient id="s" cx=".38" cy=".35"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#ffc83c"/></radialGradient>
    <g transform="translate(118 100)"><circle r="135" fill="url(#g)"/><circle r="50" fill="url(#s)"/></g>
    <path d="M600 -34L1346 ${ROOF}H-146z" fill="#f0531f"/><path d="M600 -34L1346 ${ROOF}H-146z" fill="url(#t)"/><path d="M600 6L1266 ${ROOF}H-66z" fill="#c93a10"/>
    <path d="M880 40h84v124l-84 -42z" fill="url(#b)"/><path d="M880 40h84v124l-84 -42z" fill="url(#k)"/><rect x="869" y="28" width="106" height="19" rx="4" fill="#9aa6b2"/><path d="M886 28l4 -18h24l4 18zM926 28l4 -18h24l4 18z" fill="#c8674a"/>
    ${side}<g transform="translate(1200 0) scale(-1 1)">${side}</g>`);
};

async function drawHome() {
  const counts = kindCounts(projects);
  const plural = (n: number, l: string) => `${n} ${l}${n === 1 ? "" : "s"}`;
  const line = (top: number, fontSize: number, fontWeight: number, text: string) =>
    h("div", { position: "absolute", left: 0, top, width: OG.width, justifyContent: "center", fontSize, fontWeight, color: "#fff", whiteSpace: "nowrap" }, text);
  return page("#aedafe",
    img(uri("svg+xml", roof()), OG.width, ROOF, { left: 0, top: 0 }),
    h("div", { position: "absolute", left: 555, top: 32 }, mdi("mdiHomeAssistant", 90, "#fff")),
    img(lettering("#ffffff"), 372, 104, { left: 414, top: 120 }),
    line(224, 44, 700, "Home Assistant projects"),
    line(281, 30, 500, `${plural(counts.card, "card")}, ${plural(counts.integration, "integration")}, ${plural(counts.theme, "theme")}`),
    box(34, ROOF, 1132, 630 - ROOF, WALL),
    img(room("living", 1100, 630 - ROOF - 16), 1100, 630 - ROOF - 16, { left: 50, top: ROOF + 10 }),
    box(20, ROOF - 4, 1160, 16, SLAB), box(34, 618, 1132, 12, SLAB));
}

async function drawProject(p: Project) {
  const shot = await hero(p);
  const category = categories.find((c) => c.id === p.category)!;
  const inner = { w: OG.width - 32, h: OG.height - 28 };
  // The capture in its tablet, on the right and in front of the furniture; a tall one shows its top
  const max = { w: 460, h: 520 };
  const scale = shot ? Math.min(max.w / shot.w, 1.6) : 0;
  const [w, tall] = shot ? [Math.round(shot.w * scale), Math.round(shot.h * scale)] : [0, 0];
  const shown = Math.min(tall, max.h);
  // Reduced here: resvg would leave the small text of a wide panel jagged
  const capture = shot && uri("png", await sharp(shot.data).resize({ width: w, height: tall, fit: "fill" }).png().toBuffer());
  const text = shot ? inner.w - max.w - 118 : 1060;
  // The words stay on the wall, above the furniture: the title on one line (two when long), the tagline as large as fits
  const long = p.title.length > 19;
  const size = long ? 42 : Math.min(70, Math.floor((text - 104) / (p.title.length * 0.55)));
  const lines = (px: number) => Math.ceil((p.tagline.length * px * 0.53) / text);
  const words = [32, 30, 28, 26, 24, 22].find((px) => lines(px) * px * 1.28 <= 116) ?? 20;
  return page(WALL,
    img(room(roomOf(p.category).id, inner.w, inner.h), inner.w, inner.h, { left: 16, top: 16 }),
    box(0, 0, OG.width, 16, SLAB), box(0, OG.height - 12, OG.width, 12, SLAB),
    h("div", { position: "absolute", left: 52, top: 44, width: text, flexDirection: "column" },
      h("div", { alignItems: "center", gap: 12, color: NAVY, fontSize: 27, fontWeight: 500, whiteSpace: "nowrap" },
        { type: "img", props: { src: lettering(NAVY), width: 107, height: 30 } }, `${kindLabel(p)}${p.kind === "theme" ? "" : `, ${category.label}`}`),
      h("div", { alignItems: "center", gap: 20, marginTop: 16 },
        pastille(p.icon, p.accent, 84, CARD_BG),
        h("div", { fontSize: size, fontWeight: 700, color: NAVY, letterSpacing: -0.5, lineHeight: 1.05, width: text - 104 }, p.title)),
      h("div", { marginTop: 16, fontSize: words, fontWeight: 500, color: "#23365c", lineHeight: 1.28 }, p.tagline)),
    ...(shot
      ? [h("div", { position: "absolute", left: 1132 - max.w - 12 + Math.round((max.w - w) / 2), top: shown === max.h ? 52 : Math.max(52, Math.round((OG.height - shown) / 2) - 30), padding: 12, borderRadius: 26, background: "#fff", boxShadow: "0 14px 34px 4px rgba(10,20,50,.42)" },
          h("div", { position: "relative", width: w, height: shown, borderRadius: 14, overflow: "hidden" },
            { type: "img", props: { src: capture, width: w, height: tall, style: { position: "absolute", top: 0, left: 0 } } }))]
      : []));
}

// Home screen icon: the Home Assistant house in white on a blue gradient, full bleed (iOS and Android round it)
export const appIcon = (size: number) =>
  png(
    h("div", { width: size, height: size, alignItems: "center", justifyContent: "center", backgroundImage: `linear-gradient(135deg, ${HA}, #0b7aa6)` },
      mdi("mdiHomeAssistant", Math.round(size * 0.62), "#fff")),
    size, size,
  );

// Each picture is drawn once per build and shared by its endpoint and by the pages pointing to it, so the pages
// can link it with a hash of its bytes (`og.png?v=…`): messaging apps and social sites cache a share picture by its
// URL, and an unchanged URL kept showing the old picture after a new project, tagline or hero capture.
const drawn = new Map<string, Promise<Buffer>>();
const once = (key: string, draw: () => Promise<Buffer>) => {
  if (!drawn.has(key)) drawn.set(key, draw());
  return drawn.get(key)!;
};
export const homeImage = () => once("home", drawHome);
export const projectImage = (p: Project) => once(p.slug, () => fromCache(p));

// Everything a project's picture is drawn from beside its own data: this code, the rooms, the lettering, the fonts and
// the libraries. A change to any of them draws all the pictures again.
let recipe: string | undefined;
function recipeHash() {
  if (!recipe) {
    const hash = createHash("sha256");
    const house = readdirSync("src/assets/house").filter((f) => f.endsWith(".svg")).sort().map((f) => `src/assets/house/${f}`);
    for (const f of ["src/lib/og.ts", "src/lib/rooms.ts", "src/lib/projects.ts", "src/assets/banner-name.svg", "package-lock.json", ...house]) hash.update(f).update(readFileSync(f));
    recipe = hash.digest("hex");
  }
  return recipe;
}

/** The picture of a former build when nothing it shows has changed: drawing one takes about half a second. */
async function fromCache(p: Project): Promise<Buffer> {
  const capture = p.hero && !import.meta.env.DEV ? await blobOf(shotUrl(p, p.hero.src)) : null;
  // Whether the capture has changed isn't known
  if (capture === undefined || import.meta.env.DEV) return drawProject(p);
  const data = [p.title, p.tagline, p.kind, p.icon, p.accent, kindLabel(p), categories.find((c) => c.id === p.category), capture?.hash];
  const file = `og-${createHash("sha256").update(recipeHash()).update(JSON.stringify(data)).digest("hex").slice(0, 20)}.png`;
  kept.add(file);
  if (cached(file)) return readFile(join(CACHE_DIR, file));
  const drawn = await drawProject(p);
  // Drawn without its capture because it couldn't be fetched: not a picture to keep
  if (capture && !(await source(shotUrl(p, p.hero!.src)))) return drawn;
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(join(CACHE_DIR, file), drawn);
  return drawn;
}

/** The share picture's path under the site's base with `?v=` and a hash of its bytes (og.png or og/<slug>.png). */
export async function versionedImage(path: string) {
  const slug = path.match(/^og\/(.+)\.png$/)?.[1];
  const p = slug ? projects.find((x) => x.slug === slug) : undefined;
  const buf = path === "og.png" ? await homeImage() : p ? await projectImage(p) : null;
  return buf ? `${path}?v=${createHash("sha256").update(buf).digest("hex").slice(0, 10)}` : path;
}
