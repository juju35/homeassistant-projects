import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { category, ownCode, totals } from "../src/lib/code-stats.mjs";

test("files are sorted into the right category", () => {
  assert.equal(category("tests/test_init.py", "Python"), "tests");
  assert.equal(category("src/card.test.js", "JavaScript"), "tests");
  assert.equal(category("README.md", "Markdown"), "docs");
  assert.equal(category("src/i18n/fr.js", "JavaScript"), "i18n");
  assert.equal(category("custom_components/x/translations/de.json", "JSON"), "i18n");
  assert.equal(category("src/shared/tile.js", "JavaScript"), "shared");
  assert.equal(category("src/index.js", "JavaScript"), "frontend");
  assert.equal(category("custom_components/x/sensor.py", "Python"), "python");
  assert.equal(category("hacs.json", "JSON"), "config");
});

test("totals sum the rows and merge the languages", () => {
  const a = { files: 2, lines: 30, comments: 1, frontend: 10, python: 5, shared: 0, tests: 15, i18n: 0, docs: 0, config: 0, languages: { JavaScript: 10, Python: 5 } };
  const t = totals([a, a]);
  assert.equal(t.lines, 60);
  assert.equal(ownCode(t), 30);
  assert.deepEqual(t.languages, { JavaScript: 20, Python: 10 });
});

test("code-stats.json only counts projects of the site", () => {
  const stats = JSON.parse(readFileSync("src/data/code-stats.json", "utf8"));
  const slugs = new Set(load(readFileSync("src/data/projects.yaml", "utf8")).projects.map((p) => p.slug));
  for (const r of stats.projects) assert.ok(slugs.has(r.slug), `${r.slug} is not on the site`);
  assert.ok(stats.projects.length > 0);
  for (const r of stats.projects) assert.ok(r.lines > 0, `${r.slug} has no counted line`);
});
