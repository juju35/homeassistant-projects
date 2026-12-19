import { test } from "node:test";
import assert from "node:assert/strict";
import { atom } from "../src/lib/news.mjs";
import { body, entries, pick, short, title } from "../scripts/announce-news.mjs";

const feed = atom({
  id: "x", title: "t", link: "x", self: "x", updated: "2026-12-19T00:00:00Z",
  items: [
    { title: "Pool Card", version: "1.8.0", date: "2026-12-18", url: "https://s/p/#a",
      html: "<h3>Features</h3><ul><li>Spa mode with jets</li></ul>" },
    { title: "Heating Card", version: "2.0.0", date: "2026-12-17", url: "https://s/h/#b",
      html: "<h3>Features</h3><ul><li>Pilot wire &amp; schedules</li><li>Boost</li></ul>" },
    { title: "Waste Card", version: "1.4.1", date: "2026-12-18", url: "https://s/w/#c",
      html: "<h3>Fixes</h3><ul><li>Typo</li></ul>" },
    { title: "Old Card", version: "1.1.0", date: "2026-12-01", url: "https://s/o/#d",
      html: "<h3>Features</h3><ul><li>Old</li></ul>" },
  ],
});

test("the feed is read back: title with version, link, date and decoded html", () => {
  const e = entries(feed);
  assert.equal(e.length, 4);
  assert.deepEqual([e[1].title, e[1].url, e[1].date], ["Heating Card 2.0.0", "https://s/h/#b", "2026-12-17"]);
  assert.match(e[1].html, /<li>Pilot wire &amp; schedules<\/li>/);
});

test("one entry per project with feature releases after the last digest, bigger ones first, never fix-only", () => {
  const p = pick(entries(feed), "2026-12-10");
  assert.deepEqual(p.map((i) => `${i.name} ${i.latest.version}`), ["Heating Card 2.0.0", "Pool Card 1.8.0"]);
  assert.equal(pick(entries(feed), "2026-12-18").length, 0);
});

test("the digest puts new projects first, then one short line per updated project", () => {
  const items = pick(entries(feed), "2026-12-10");
  const fresh = [{ slug: "ha-pool-card", title: "Pool Card", kind: "card", tagline: "Your pool at a glance" }];
  const b = body(items, "2026-12-10", fresh);
  assert.match(b, /^1 new project and 1 updated project since 10 December 2026\./);
  assert.match(b, /## 🆕 New projects\n\n\*\*\[Pool Card\]\(https:\/\/juju35\.github\.io\/homeassistant-projects\/projects\/ha-pool-card\/\)\*\* · card\nYour pool at a glance/);
  assert.match(b, /## ✨ Updated\n\n- \*\*\[Heating Card 2\.0\.0\]\(https:\/\/s\/h\/#b\)\*\*: Pilot wire & schedules \(\+1 more\)/);
  assert.doesNotMatch(b, /- \*\*\[Pool Card/);
  assert.doesNotMatch(b, /Waste|Old Card/);
  assert.equal(title("2026-12-19"), "What's new: 19 December 2026");
});

test("a short line drops asides in parentheses, even unclosed ones", () => {
  assert.equal(short("<h3>Features</h3><ul><li>Gas bottles (bottles): butane and propane</li></ul>"), "Gas bottles: butane and propane");
  assert.equal(short("<h3>Features</h3><ul><li>Weather scene: add wind_threshold (default 30 km/h; more</li></ul>"), "Weather scene: add wind_threshold");
});

test("a short line keeps the first sentence only", () => {
  assert.equal(short("<h3>Features</h3><ul><li>New camera layout. It shows more: and more</li></ul>"), "New camera layout");
});
