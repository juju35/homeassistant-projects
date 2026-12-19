import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "../scripts/seed-discussions.mjs";

const CATEGORIES = ["General", "Q&A", "Ideas", "Show and tell"];

test("every example post has a known category, a unique title and a body, never IPTV", () => {
  const posts = load();
  const seen = new Set();
  for (const p of posts) {
    assert.ok(CATEGORIES.includes(p.category), `${p.title}: category ${p.category}`);
    assert.ok(p.title && p.body);
    assert.ok(!seen.has(p.title), `duplicate ${p.title}`);
    seen.add(p.title);
    assert.doesNotMatch(`${p.title}${p.body}${p.answer ?? ""}`, /iptv/i);
  }
  for (const c of CATEGORIES) assert.ok(posts.some((p) => p.category === c), `no example in ${c}`);
});
