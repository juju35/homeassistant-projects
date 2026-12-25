import { test } from "node:test";
import assert from "node:assert/strict";
import { atom, byDay, featureCount, featureItems, headline, isMajorRelease, isNotable, newest } from "../src/lib/news.mjs";

test("headline takes the first Features item", () => {
  const html = "<h4>Fixes</h4><ul><li>A fix</li></ul><h4>Features</h4><ul><li>New <strong>panel</strong> &amp; card</li><li>b</li></ul>";
  assert.equal(headline(html), "New panel & card");
});

test("headline falls back to the first item, without its nested list", () => {
  assert.equal(headline("<ul><li>Top<ul><li>nested</li></ul></li></ul>"), "Top");
  assert.equal(headline("<p>Only a paragraph</p>"), "Only a paragraph");
  assert.equal(headline(""), "");
});

test("headline cuts long lines on a word", () => {
  const h = headline(`<ul><li>${"word ".repeat(40)}</li></ul>`, 30);
  assert.ok(h.length <= 30 && h.endsWith("…") && !h.includes("wor…"), h);
});

test("newest sorts by date, then title, and drops undated", () => {
  const out = newest(
    [
      { title: "B", date: "2026-11-02" },
      { title: "A", date: "2026-11-02" },
      { title: "C", date: "2026-11-20" },
      { title: "D", date: "" },
    ],
    3,
  );
  assert.deepEqual(out.map((i) => i.title), ["C", "A", "B"]);
});

test("atom escapes titles and content", () => {
  const xml = atom({
    id: "https://x/", title: "T", link: "https://x/", self: "https://x/releases.xml", updated: "2026-11-20T00:00:00Z",
    items: [{ title: "A & B", version: "1.0.0", date: "2026-11-20", url: "https://x/p/#v", html: "<ul><li>x</li></ul>" }],
  });
  assert.match(xml, /<title>A &amp; B 1\.0\.0<\/title>/);
  assert.match(xml, /<content type="html">&lt;ul&gt;/);
  assert.match(xml, /<updated>2026-11-20T00:00:00Z<\/updated>/);
});

test("newest orders same-day versions by release time", () => {
  const out = newest(
    [
      { title: "A", date: "2026-11-22", at: "2026-11-22T08:00:00Z" },
      { title: "B", date: "2026-11-22", at: "2026-11-22T20:00:00Z" },
    ],
    2,
  );
  assert.deepEqual(out.map((i) => i.title), ["B", "A"]);
});

test("isNotable keeps Features and Breaking releases and skips fix-only patches", () => {
  assert.equal(isNotable("<h3>Features</h3><ul><li>New panel</li></ul>"), true);
  assert.equal(isNotable("<h3>Breaking changes</h3><ul><li>Renamed option</li></ul>"), true);
  assert.equal(isNotable("<h3>Fixes</h3><ul><li>Minor bugfix</li></ul>"), false);
  assert.equal(isNotable("<h3>Maintenance</h3><ul><li>Bump deps</li></ul>"), false);
});

test("featureCount and isMajorRelease identify major feature updates", () => {
  const twoFeats = "<h3>Features</h3><ul><li>One</li><li>Two</li></ul>";
  const oneFeat = "<h3>Features</h3><ul><li>One</li></ul>";
  assert.equal(featureCount(twoFeats), 2);
  assert.equal(isMajorRelease("1.5.0", twoFeats), true);
  assert.equal(isMajorRelease("2.0.0", oneFeat), true);
  assert.equal(isMajorRelease("1.5.0", oneFeat), false);
});

test("byDay groups a project's versions of the day, majors first, without fix-only patches", () => {
  const v = (slug, version, date, html) => ({ project: { slug }, title: slug, version, date, html });
  const f = (...x) => `<h3>Features</h3><ul>${x.map((l) => `<li>${l}</li>`).join("")}</ul>`;
  const days = byDay(
    [
      v("a", "1.2.0", "2026-12-02", f("one")), v("a", "1.1.0", "2026-12-02", f("two")), v("a", "1.0.1", "2026-12-01", "<h3>Fixes</h3><ul><li>x</li></ul>"),
      v("b", "2.0.0", "2026-12-02", f("three")), v("c", "1.1.0", "2026-11-30", f("four")), v("d", "1.1.0", "2026-11-29", f("five")), v("e", "1.1.0", "", f("six")),
    ],
    2,
  );
  assert.deepEqual(days.map((d) => d.date), ["2026-12-02", "2026-11-30"]);
  assert.deepEqual(days[0].items.map((i) => i.title), ["b", "a"]);
  assert.deepEqual(days[0].items[1].versions, ["1.2.0", "1.1.0"]);
  assert.deepEqual(days[0].items[1].lines, ["one", "two"]);
});

test("featureItems lists the features and breaking changes, not the fixes", () => {
  const html = "<h3>Features</h3><ul><li><strong>Wi-Fi</strong> &amp; more</li><li>Second</li></ul><h3>Fixes</h3><ul><li>Typo</li></ul><h3>Breaking changes</h3><ul><li>Renamed</li></ul>";
  assert.deepEqual(featureItems(html), ["Wi-Fi & more", "Second", "Renamed"]);
  assert.deepEqual(featureItems("<h3>Fixes</h3><ul><li>Typo</li></ul>"), []);
});
