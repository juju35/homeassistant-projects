// The roadmap: valid entries, tied to the projects of the site, and ROADMAP.md generated from it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { loadRoadmap, place, roadmapMarkdown, splitRelease, ROADMAP_STATUSES, ROADMAP_TYPES } from "../src/lib/roadmap.mjs";

const { categories, projects } = load(readFileSync(new URL("../src/data/projects.yaml", import.meta.url), "utf8"));
const slugs = new Set(projects.map((p) => p.slug));
const items = loadRoadmap();

test("every roadmap entry is complete and unique", () => {
  const ids = new Set();
  for (const i of items) {
    assert.ok(i.id && !ids.has(i.id), `duplicate or missing id ${i.id}`);
    ids.add(i.id);
    assert.ok(ROADMAP_TYPES.includes(i.type), `${i.id}: type`);
    assert.ok(ROADMAP_STATUSES.includes(i.status), `${i.id}: status`);
    assert.ok(categories.some((c) => c.id === i.category), `${i.id}: category ${i.category}`);
    assert.ok(i.title && i.summary, `${i.id}: title and summary`);
    assert.doesNotMatch(`${i.title} ${i.summary}`, /iptv/i, i.id);
  }
});

test("a new project is not on the site yet, an improvement points to a project of the site", () => {
  for (const i of items) {
    if (i.type === "new") {
      assert.match(i.id, /^ha-[a-z0-9-]+$/, i.id);
      assert.ok(!slugs.has(i.id), `${i.id} is already a project: remove it from the roadmap`);
      assert.equal(i.project, undefined, i.id);
      assert.ok(["card", "integration"].includes(i.kind), i.id);
    } else {
      assert.equal(i.kind, undefined, i.id);
      assert.ok(slugs.has(i.project), `${i.id}: unknown project ${i.project}`);
    }
  }
});

test("ROADMAP.md is generated from roadmap.yaml (node scripts/roadmap.mjs)", () => {
  const md = readFileSync(new URL("../ROADMAP.md", import.meta.url), "utf8");
  assert.equal(md, roadmapMarkdown(items, categories));
});

test("the status of an idea places it on the page", () => {
  assert.deepEqual(ROADMAP_STATUSES.map(place), ["plot", "plot", "drawing", "building"]);
});

test("the release a summary starts with is told apart from its text", () => {
  assert.deepEqual(splitRelease("Energy Hub 3.0: a leak alert at night"), { release: "Energy Hub 3.0", text: "A leak alert at night" });
  const plain = "The mains voltage over 30 days: lowest and highest";
  assert.deepEqual(splitRelease(plain), { release: null, text: plain });
});
