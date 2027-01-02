// Shape of projects.yaml: a slip of YAML (an unquoted ": " turning a highlight into an object, shown as
// "[object Object]" on the page) or a reference to nothing fails here rather than on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "js-yaml";
import * as mdi from "@mdi/js";

const { categories, contributors, packs, projects } = load(
  readFileSync(new URL("../src/data/projects.yaml", import.meta.url), "utf8"),
);
// src/lib/projects.ts
const CUSTOM_ICONS = [
  "immichLogo", "matterLogo", "proxmoxLogo", "renaultLogo", "familyLinkLogo", "loadSheddingLogo", "pelletStockLogo",
  "waterSoftenerLogo", "upsLogo", "routerLogo", "homeEfficiencyLogo",
];
const slugs = new Set(projects.map((p) => p.slug));
const images = (p) => ["hero", "screenshots", "animations"].flatMap((k) => [p[k] ?? []].flat());

test("every text field is a plain string", () => {
  for (const p of projects) {
    for (const k of ["title", "tagline", "summary", "keywords"]) {
      if (p[k] !== undefined) assert.equal(typeof p[k], "string", `${p.slug}: ${k}`);
    }
    for (const h of p.highlights ?? []) {
      assert.equal(typeof h, "string", `${p.slug}: highlight ${JSON.stringify(h)} — quote it, it contains ": "`);
    }
    for (const w of p.worksWith ?? []) assert.equal(typeof w.why, "string", `${p.slug}: worksWith ${w.slug}`);
    for (const i of images(p)) assert.equal(typeof (i.caption ?? ""), "string", `${p.slug}: caption of ${i.src}`);
  }
});

test("slugs, titles and card types are unique", () => {
  assert.equal(slugs.size, projects.length, "duplicate slug");
  const seen = new Map();
  for (const p of projects) {
    assert.ok(!seen.has(p.title), `${p.slug}: same title as ${seen.get(p.title)}`);
    seen.set(p.title, p.slug);
  }
  const types = projects.flatMap((p) => p.cardTypes ?? []);
  assert.equal(new Set(types).size, types.length, "a card type is listed twice");
});

test("references point to something that exists", () => {
  const cats = new Set(categories.map((c) => c.id));
  for (const p of projects) {
    assert.ok(cats.has(p.category), `${p.slug}: unknown category ${p.category}`);
    for (const w of p.worksWith ?? []) assert.ok(slugs.has(w.slug), `${p.slug}: worksWith ${w.slug}`);
    assert.ok(!p.archived && !p.replacedBy, `${p.slug}: archived projects are removed from the site (see CLAUDE.md)`);
    for (const i of images(p)) assert.ok(i.src, `${p.slug}: an image without src`);
  }
  for (const k of packs ?? []) {
    assert.ok(k.projects.length >= 2, `pack ${k.id}: fewer than two projects`);
    for (const s of k.projects) assert.ok(slugs.has(s), `pack ${k.id}: unknown project ${s}`);
  }
  for (const c of contributors ?? []) {
    if (c.project) assert.ok(slugs.has(c.project), `${c.login}: project ${c.project}`);
  }
});

test("every icon exists in @mdi/js (or is a custom icon)", () => {
  const ok = (name) => CUSTOM_ICONS.includes(name) || name in mdi;
  for (const p of projects) assert.ok(ok(p.icon), `${p.slug}: icon ${p.icon}`);
  for (const k of packs ?? []) assert.ok(ok(k.icon), `pack ${k.id}: icon ${k.icon}`);
  for (const c of categories) {
    for (const i of [c.icon]) assert.ok(ok(i), `category ${c.id}: icon ${i}`);
  }
});

test("a user manual is an https address", () => {
  for (const p of projects.filter((p) => p.manual !== undefined)) {
    assert.match(p.manual, /^https:\/\/\S+$/, `${p.slug}: manual`);
  }
});

test("every category has its illustrated header, by day and by night", () => {
  const places = readFileSync(new URL("../src/lib/scenes.ts", import.meta.url), "utf8");
  for (const { id } of [...categories, { id: "lost" }]) {
    assert.match(places, new RegExp(`^  ${id}: \\{`, "m"), `${id}: missing in src/lib/scenes.ts`);
    for (const theme of ["light", "dark"])
      assert.ok(existsSync(new URL(`../public/scenes/${id}-${theme}.svg`, import.meta.url)), `${id}-${theme}.svg: run scripts/scenes.py`);
  }
});

test("each category lives in one room of the house (src/lib/rooms.ts)", () => {
  const rooms = readFileSync(new URL("../src/lib/rooms.ts", import.meta.url), "utf8");
  const places = [...rooms.matchAll(/places: \[([^\]]+)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  assert.deepEqual([...places].sort(), categories.map((c) => c.id).sort());
});
