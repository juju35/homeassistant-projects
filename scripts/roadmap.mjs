// Writes ROADMAP.md from src/data/roadmap.yaml (run after editing the YAML; a unit test checks they agree).
import { readFileSync, writeFileSync } from "node:fs";
import { load } from "js-yaml";
import { loadRoadmap, roadmapMarkdown } from "../src/lib/roadmap.mjs";

const { categories } = load(readFileSync(new URL("../src/data/projects.yaml", import.meta.url), "utf8"));
writeFileSync(new URL("../ROADMAP.md", import.meta.url), roadmapMarkdown(loadRoadmap(), categories));
console.log("ROADMAP.md written");
