import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as yaml from "js-yaml";
import { added, body, title } from "../scripts/announce.mjs";

const doc = yaml.load(readFileSync("src/data/projects.yaml", "utf8"));

test("only the projects missing from the previous projects.yaml are announced", () => {
  const before = { projects: doc.projects.slice(1) };
  assert.deepEqual(added(before, doc).map((p) => p.slug), [doc.projects[0].slug]);
  assert.equal(added(doc, doc).length, 0);
});

test("titles follow the kind of the project", () => {
  assert.equal(title({ kind: "card", title: "X Card" }), "New card: X Card");
  assert.equal(title({ kind: "integration", title: "Y" }), "New integration: Y");
  assert.equal(title({ kind: "theme", title: "Z" }), "New theme: Z");
});

test("every project gets a post with its page, repo and Marketplace links, never IPTV", () => {
  for (const p of doc.projects) {
    const b = body(p);
    assert.match(b, new RegExp(`/homeassistant-projects/projects/${p.slug}/`));
    assert.match(b, new RegExp(`github.com/juju35/${p.slug}\\)`));
    assert.match(b, /marketplace_repository/);
    assert.doesNotMatch(b, /iptv/i);
  }
  assert.throws(() => body({ slug: "ha-iptv", title: "IPTV", kind: "integration", tagline: "x" }));
});

test("a project whose issues are off sends its bugs to the discussions", () => {
  const p = { slug: "ha-x", title: "X", kind: "card", tagline: "x" };
  assert.match(body(p), /ha-x\/issues\/new/);
  assert.doesNotMatch(body({ ...p, issues: false }), /\/issues/);
});
