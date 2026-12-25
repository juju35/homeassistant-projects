import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { calendar, draw } from "../src/lib/garden.mjs";

const garden = JSON.parse(readFileSync("src/data/garden.json", "utf8"));
const counters = [{ label: "Stars", value: 1234 }];

test("the calendar holds 53 weeks, from a Sunday to the last day", () => {
  const days = calendar({ "2026-12-24": 3 }, "2026-12-25");
  assert.equal(new Date(`${days[0].date}T00:00Z`).getUTCDay(), 0);
  assert.equal(days.at(-1).date, "2026-12-25");
  assert.equal(days.find((d) => d.date === "2026-12-24").n, 3);
  assert.equal(Math.ceil(days.length / 7), 53);
});

test("every flower of the garden is drawn, a whole year included", () => {
  const year = Object.fromEntries(calendar({}, "2027-10-14").map((d, i) => [d.date, 1 + (i % 9)]));
  for (const [days, end] of [[garden.days, garden.generated], [year, "2027-10-14"]])
    for (const phone of [false, true]) {
      const svg = draw({ days: calendar(days, end), stars: garden.stars, counters, theme: "light", phone });
      const ids = new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      const used = [...svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)].map((m) => m[1]);
      assert.ok(used.length > 10);
      for (const id of used) assert.ok(ids.has(id), `#${id} is not drawn`);
      assert.equal(ids.size, [...svg.matchAll(/\sid="/g)].length, "an id is used twice");
      assert.doesNotMatch(svg, /NaN|undefined/);
    }
});

test("a quiet year still makes a picture", () => {
  assert.match(draw({ days: calendar({}, "2026-12-25"), counters }), /<\/svg>$/);
});
