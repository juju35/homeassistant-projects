// garden/{wide,phone}-{light,dark}.svg: the statistics at the end of the README of juju35/juju35, drawn as a garden
// (src/lib/garden.mjs) from src/data/garden.json, which deploy.yml refreshes before each build (scripts/garden-data.mjs).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { APIRoute, GetStaticPaths } from "astro";
import codeStats from "../../data/code-stats.json";
import garden from "../../data/garden.json";
import { ownCode, totals } from "../../lib/code-stats.mjs";
import { calendar, draw } from "../../lib/garden.mjs";
import { projects } from "../../lib/projects";

export const getStaticPaths: GetStaticPaths = () =>
  ["wide", "phone"].flatMap((size) => ["light", "dark"].map((theme) => ({ params: { name: `${size}-${theme}` }, props: { size, theme } })));

const uri = async (type: string, ...path: string[]) => `data:${type};base64,${(await readFile(join(process.cwd(), ...path))).toString("base64")}`;

export const GET: APIRoute = async ({ props }) => {
  const { size, theme } = props as { size: string; theme: string };
  const phone = size === "phone";
  const font = await uri("font/woff2", "node_modules/@fontsource/roboto/files/roboto-latin-700-normal.woff2");
  const svg = draw({
    days: calendar(garden.days, garden.generated),
    stars: garden.stars,
    counters: [
      { label: "Stars", value: garden.stars.at(-1)?.total ?? 0 },
      { label: "Projects", value: projects.length },
      { label: "Pull requests merged", value: garden.merged },
      { label: "Lines of code", value: ownCode(totals(codeStats.projects)) },
    ],
    theme,
    phone,
    font: `@font-face{font-family:R;src:url(${font})}`,
    background: await uri("image/webp", "src/assets/garden", `bg-${phone ? "phone-" : ""}${theme}.webp`),
    dog: await uri("image/svg+xml", "public/scenes/street", `retriever-${theme}.svg`),
    moon: (await readFile(join(process.cwd(), "src/assets/garden/moon.svg"), "utf8")).replace(/^<svg[^>]*>|<\/svg>\s*$/g, ""),
  });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};
