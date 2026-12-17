import { test } from "node:test";
import assert from "node:assert/strict";
import { atom, featureCount, featured, headline, isMajorRelease, isNotable, newest } from "../src/lib/news.mjs";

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

test("featured puts new projects and major feature additions ahead of minor updates and drops fixes", () => {
  const out = featured(
    [
      { title: "Fix Only", version: "1.2.1", date: "2026-12-17", at: "2026-12-17T23:00:00Z", html: "<h3>Fixes</h3><ul><li>Fix</li></ul>" },
      { title: "Minor Feat", version: "1.2.0", date: "2026-12-17", at: "2026-12-17T22:00:00Z", html: "<h3>Features</h3><ul><li>Small option</li></ul>" },
      { title: "Major Feat", version: "1.5.0", date: "2026-12-17", at: "2026-12-17T20:00:00Z", html: "<h3>Features</h3><ul><li>A</li><li>B</li></ul>" },
      { title: "New Card", version: "0.1.0", date: "2026-12-17", at: "2026-12-17T18:00:00Z", isNew: true, html: "<h3>Features</h3><ul><li>First release</li></ul>" },
    ],
    3,
  );
  assert.deepEqual(out.map((i) => i.title), ["Major Feat", "New Card", "Minor Feat"]);
});
