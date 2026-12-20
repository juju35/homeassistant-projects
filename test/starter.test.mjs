// Starter's files: the detection rules of starter-rules.yaml are valid against projects.yaml, and the helpers that
// build starter/catalog.json and starter/news.json do what Starter expects.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { catalogProject, features, haIcon, newsItems, ruleErrors } from "../src/lib/starter.mjs";
import { isMajorRelease, isNotable } from "../src/lib/news.mjs";

const read = (f) => load(readFileSync(new URL(`../src/data/${f}`, import.meta.url), "utf8"));
const { projects } = read("projects.yaml");
const rules = read("starter-rules.yaml");

test("every Starter rule is valid against the projects of the site", () => {
  assert.deepEqual(ruleErrors(rules, projects), []);
});

test("no rule for an IPTV project, nor an archived one", () => {
  for (const slug of Object.keys(rules)) assert.doesNotMatch(slug, /iptv/i);
});

test("a rule on an unknown project, a card the project doesn't have, a bad pattern are reported", () => {
  const p = [{ slug: "ha-x-card", cardTypes: ["x-card"] }];
  const errors = ruleErrors(
    {
      "ha-nope": { entities: ["light"] },
      "ha-x-card": { entities: ["Light"], entity_ids: ["(unclosed"], card: { type: "y-card", scope: "area" } },
    },
    p,
  );
  assert.ok(errors.some((e) => e.startsWith("ha-nope")));
  assert.ok(errors.some((e) => e.includes("entity token Light")));
  assert.ok(errors.some((e) => e.includes("regular expression")));
  assert.ok(errors.some((e) => e.includes("y-card")));
  assert.ok(errors.some((e) => e.includes("needs a key")));
});

test("MDI names become Home Assistant icon names", () => {
  assert.equal(haIcon("mdiFloorPlan"), "mdi:floor-plan");
  assert.equal(haIcon("mdiNumeric1Box"), "mdi:numeric-1-box");
  assert.equal(haIcon("proxmoxLogo"), "mdi:server");
});

test("a catalogue project carries its rule, version and screenshot", () => {
  const p = projects.find((x) => x.slug === "ha-vacuum-card");
  const entry = catalogProject(p, { rule: rules[p.slug], version: "2.0.0", image: "https://raw.githubusercontent.com/juju35/ha-vacuum-card/main/screenshots/card.png" });
  assert.equal(entry.kind, "card");
  assert.equal(entry.icon, "mdi:robot-vacuum");
  assert.deepEqual(entry.rule, rules[p.slug]);
  assert.equal(entry.version, "2.0.0");
});

test("features: the top-level items of the Features and Breaking sections only", () => {
  const html = "<h3>Features</h3><ul><li>Floors in the overview<ul><li>nested</li></ul></li><li>A badge</li></ul><h3>Fixes</h3><ul><li>A fix</li></ul>";
  assert.deepEqual(features(html), ["Floors in the overview", "A badge"]);
});

test("news: new projects and feature releases of the period, fix-only versions left out, newest first", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const items = newsItems(
    [
      { project: { slug: "ha-a" }, created: "2026-12-18T10:00:00Z", entries: [] },
      {
        project: { slug: "ha-b" },
        created: "2026-01-01T00:00:00Z",
        entries: [
          { version: "1.2.0", date: "2026-12-15", html: "<h3>Features</h3><ul><li>New view</li></ul>" },
          { version: "1.1.1", date: "2026-12-10", html: "<h3>Fixes</h3><ul><li>Fix</li></ul>" },
          { version: "1.0.0", date: "2026-01-02", html: "<h3>Features</h3><ul><li>Old</li></ul>" },
        ],
      },
    ],
    { now, isNotable, isMajor: isMajorRelease },
  );
  assert.deepEqual(
    items.map((i) => [i.slug, i.kind, i.version]),
    [
      ["ha-a", "new", null],
      ["ha-b", "release", "1.2.0"],
    ],
  );
  assert.deepEqual(items[1].features, ["New view"]);
});
