// Share pictures (Open Graph, 1200×630) and home screen icons, drawn at build time from the projects' data with
// satori (layout → SVG) and resvg (SVG → PNG), so they follow every new project, icon or accent by themselves.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { icon, kindLabel, categories, projects, shotUrl, type Project } from "./projects";
import { kindCounts } from "./kinds";

const require = createRequire(import.meta.url);
const font = (w: number) => readFileSync(require.resolve(`@fontsource/roboto/files/roboto-latin-${w}-normal.woff`));
const FONTS = [400, 500, 700].map((weight) => ({ name: "Roboto", data: font(weight), weight: weight as 400 | 500 | 700, style: "normal" as const }));

export const OG = { width: 1200, height: 630 };
const HA = "#41bdf5";
// The ha-neutral palette of the ha-* cards' charter (light theme), as in global.css
const CARD_BG = "#ffffff";
const PRIMARY = "#2563eb";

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

// The hero screenshot as a data URI, with its size, or nothing if it can't be read (the picture is drawn without it)
async function hero(p: Project) {
  if (!p.hero) return null;
  try {
    const res = await fetch(shotUrl(p, p.hero.src), { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "image/png";
    // PNG: width and height are in the IHDR chunk; GIF: in the logical screen descriptor
    const [w, ht] = buf.toString("ascii", 1, 4) === "PNG" ? [buf.readUInt32BE(16), buf.readUInt32BE(20)]
      : buf.toString("ascii", 0, 3) === "GIF" ? [buf.readUInt16LE(6), buf.readUInt16LE(8)] : [0, 0];
    if (!w || !ht) return null;
    return { src: `data:${type};base64,${buf.toString("base64")}`, w, h: ht };
  } catch {
    return null;
  }
}

// The pictures are the juju35 banner recomposed at this format (scripts/share_banner.py): its sky, its shelf, and its
// cream strip whose gauges carry the figures of the site or the facts of the project
const NAVY = "#02236b";
const SLATE = "#415a85";
const backdrop = (name: string): Node => ({ type: "img", props: {
  src: `data:image/png;base64,${readFileSync(`src/assets/share-${name}.png`).toString("base64")}`,
  width: OG.width, height: OG.height, style: { position: "absolute", top: 0, left: 0 } } });
const picture = (art: string, shelf: number, gauges: Node[], ...sky: Node[]) =>
  png(
    h("div", { position: "relative", width: OG.width, height: OG.height, fontFamily: "Roboto" },
      backdrop(art), ...sky,
      h("div", { position: "absolute", left: 32, top: shelf, width: OG.width - 64, height: OG.height - shelf, alignItems: "center", gap: 20 }, ...gauges)),
    OG.width, OG.height,
  );
const gauge = (height: number, i: string, c: string, ...text: Node[]) =>
  h("div", { flexGrow: 1, flexShrink: 0, flexBasis: height > 80 ? 0 : "auto", height, padding: "0 14px", alignItems: "center", justifyContent: "center", gap: 14, borderRadius: 18, background: "#f0f0f0", border: "2px solid #d9dadd" },
    mdi(i, Math.round(height * 0.55), c),
    h("div", { alignItems: "baseline", gap: 10, whiteSpace: "nowrap" }, ...text));

// The banner's signature: the Home Assistant logo and the name
const mark = (name: string, width: number, height: number, style: Record<string, unknown> = {}): Node => ({ type: "img", props: {
  src: `data:image/svg+xml;base64,${readFileSync(`src/assets/banner-${name}.svg`).toString("base64")}`, width, height, style } });
const signature = () => h("div", { alignItems: "center", gap: 8, flex: "none" }, mark("logo", 72, 70), mark("name", 186, 52));

async function drawHome() {
  const counts = kindCounts(projects);
  const count = (v: number, l: string, c: string, i: string) =>
    gauge(90, i, c, h("div", { fontSize: 42, fontWeight: 700, color: NAVY }, `${v}`), h("div", { fontSize: 29, fontWeight: 500, color: SLATE }, l));
  return picture("banner", 500, [
    count(counts.card, "cards", "#ffc107", "mdiViewDashboardVariant"),
    count(counts.integration, "integrations", "#0fd6a0", "mdiPuzzle"),
    count(counts.theme, counts.theme === 1 ? "theme" : "themes", "#ff5252", "mdiThemeLightDark"),
  ],
    mark("logo", 160, 156, { position: "absolute", left: 396, top: 22 }),
    mark("name", 448, 125, { position: "absolute", left: 576, top: 46 }),
    mark("line", 585, 49, { position: "absolute", left: 420, top: 184 }));
}

async function drawProject(p: Project) {
  const shot = await hero(p);
  const category = categories.find((c) => c.id === p.category);
  const fact = (l: string, c: string, i: string) => gauge(72, i, c, h("div", { fontSize: 23, fontWeight: 500, color: NAVY }, l));
  // The capture stands on the shelf in the place of the living room; a tall one shows its top and goes down behind it
  const SHELF = 507;
  const room = { w: 400, h: SHELF - 34 };
  const scale = shot ? Math.min(room.w / shot.w, 1.6) : 0;
  const [w, tall] = shot ? [Math.round(shot.w * scale), Math.round(shot.h * scale)] : [0, 0];
  const shown = Math.min(tall, room.h);
  const r = tall > room.h ? "18px 18px 0 0" : "18px";
  const text = shot ? 690 : 1120;
  return picture(shot ? "sky" : "room", 520, [
    signature(),
    fact(kindLabel(p), p.kind === "theme" ? "#ff5252" : p.kind === "integration" ? "#0fd6a0" : "#ffc107", p.kind === "theme" ? "mdiThemeLightDark" : p.kind === "integration" ? "mdiPuzzle" : "mdiViewDashboardVariant"),
    ...(p.kind === "theme" ? [] : [fact(category?.label ?? "", category?.accent ?? PRIMARY, category?.icon ?? "mdiShape")]),
    fact("Marketplace", "#0a9dff", "mdiStorefrontOutline"),
  ],
    h("div", { position: "absolute", left: 36, top: 32, width: text, flexDirection: "column", gap: 16 },
      h("div", { alignItems: "center", gap: 22 },
        pastille(p.icon, p.accent, 84, CARD_BG),
        h("div", { flexDirection: "column" },
          h("div", { fontSize: p.title.length > 20 ? 44 : 56, fontWeight: 700, color: NAVY, letterSpacing: -0.5, lineHeight: 1.1, whiteSpace: "nowrap" }, p.title),
          h("div", { fontSize: 23, fontWeight: 500, color: SLATE, whiteSpace: "nowrap" }, "for Home Assistant"))),
      h("div", { fontSize: p.tagline.length > 105 ? 23 : 27, fontWeight: 500, color: "#23447c", lineHeight: 1.32 }, p.tagline)),
    ...(shot
      ? [h("div", { position: "absolute", left: 764 + Math.round((room.w - w) / 2), top: SHELF - shown, width: w, height: shown, borderRadius: r, overflow: "hidden", boxShadow: "0 0 0 5px #fff, 0 10px 34px 4px rgba(2,35,107,.35)" },
          { type: "img", props: { src: shot.src, width: w, height: tall, style: { position: "absolute", top: 0, left: 0 } } })]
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
export const projectImage = (p: Project) => once(p.slug, () => drawProject(p));

/** The share picture's path under the site's base with `?v=` and a hash of its bytes (og.png or og/<slug>.png). */
export async function versionedImage(path: string) {
  const slug = path.match(/^og\/(.+)\.png$/)?.[1];
  const p = slug ? projects.find((x) => x.slug === slug) : undefined;
  const buf = path === "og.png" ? await homeImage() : p ? await projectImage(p) : null;
  return buf ? `${path}?v=${createHash("sha256").update(buf).digest("hex").slice(0, 10)}` : path;
}
