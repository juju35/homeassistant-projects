import { test } from "node:test";
import assert from "node:assert/strict";
import { EVERYWHERE, aisle, shelved } from "../src/lib/brand-shelves.mjs";

const p = (...c) => c.map((category) => ({ category }));
const sizes = { energy: 20, car: 10, home: 12, climate: 18 };

test("a brand stands in the category of most of its projects, the smallest on a tie", () => {
  assert.equal(aisle(p("energy", "car", "energy"), sizes), "energy");
  assert.equal(aisle(p("energy", "car"), sizes), "car");
});

test("a brand of four categories or more is found everywhere", () => {
  assert.equal(aisle(p("energy", "car", "home", "climate"), sizes), EVERYWHERE);
});

test("shelves start with the most supported brands", () => {
  const b = (name, n) => ({ name, projects: Array(n) });
  assert.deepEqual(shelved([b("Z", 1), b("a", 1), b("M", 3)]).map((x) => x.name), ["M", "a", "Z"]);
});
