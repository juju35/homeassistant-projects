// The roadmap (src/data/roadmap.yaml): ideas not built yet, and the ROADMAP.md generated from it.
import { readFileSync } from "node:fs";
import { load } from "js-yaml";

export const ROADMAP_TYPES = ["new", "improvement"];
export const STATUS_LABEL = { priority: "Priority", planned: "Planned", validation: "To validate", "in-progress": "In progress" };
export const ROADMAP_STATUSES = Object.keys(STATUS_LABEL);

/** The entries of a roadmap.yaml text (the site imports it with `?raw`, the scripts and tests read the file). */
export const parseRoadmap = (text) => load(text)?.items ?? [];

export function loadRoadmap(url = new URL("../data/roadmap.yaml", import.meta.url)) {
  return parseRoadmap(readFileSync(url, "utf8"));
}

const repo = (slug) => `[${slug}](https://github.com/juju35/${slug})`;

/** ROADMAP.md: new projects, then improvements, each grouped by category in the order of projects.yaml. */
export function roadmapMarkdown(items, categories) {
  const lines = [
    "# Roadmap",
    "",
    "<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->",
    "",
    "Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of",
    "the project concerned.",
  ];
  const section = (title, type, cell) => {
    const list = items.filter((i) => i.type === type);
    if (!list.length) return;
    lines.push("", `## ${title}`);
    for (const c of categories) {
      const inCat = list.filter((i) => i.category === c.id);
      if (!inCat.length) continue;
      lines.push("", `### ${c.label ?? c.id}`, "", "| Idea | What | Status |", "|---|---|---|");
      for (const i of inCat) lines.push(`| ${cell(i)} | ${i.summary} | ${STATUS_LABEL[i.status]} |`);
    }
  };
  section("New projects", "new", (i) => `**${i.title}** \`${i.id}\``);
  section("Improvements of existing projects", "improvement", (i) => `**${i.title}** — ${repo(i.project)}`);
  if (!items.length) lines.push("", "Every idea planned so far is built.");
  return lines.join("\n") + "\n";
}

/** Where the page shows an idea, from its status: on the building, on its plot of land or on the drawing board. */
export const place = (status) => ({ "in-progress": "building", validation: "drawing" })[status] ?? "plot";

/** « Energy Hub 3.0: a leak alert… » → the version it comes with, and the text that stands without it. */
export function splitRelease(summary) {
  const m = /^([^:.]{2,40} \d+\.\d+): (.+)$/s.exec(summary);
  return m ? { release: m[1], text: m[2][0].toUpperCase() + m[2].slice(1) } : { release: null, text: summary };
}
