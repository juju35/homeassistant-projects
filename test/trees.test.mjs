// The files of the repositories and their hashes (src/lib/trees.ts): what tells an unchanged capture from a new one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { blobOf, parseTree } from "../src/lib/trees.ts";

const A = "a".repeat(40);
const B = "b".repeat(40);
const raw = (slug, path) => `https://raw.githubusercontent.com/juju35/${slug}/main/${path}`;

test("the output of git ls-tree gives the hash of each file, any name included", () => {
  const files = parseTree([`100644 blob ${A}\tREADME.md`, `100644 blob ${B}\timages/été 2.png`, `160000 commit ${A}\tsub`, ""].join("\0"));
  assert.deepEqual([...files], [["README.md", A], ["images/été 2.png", B]]);
});

test("a file is found at the commit listed, a missing one is null, and each repository is asked once", async () => {
  let asked = 0;
  const treeOf = async () => (asked++, { commit: "c0ffee", files: new Map([["images/a b.png", A]]) });
  assert.deepEqual(await blobOf(raw("ha-x", "images/a%20b.png"), treeOf), {
    hash: A, slug: "ha-x", url: "https://raw.githubusercontent.com/juju35/ha-x/c0ffee/images/a%20b.png",
  });
  assert.equal(await blobOf(raw("ha-x", "images/none.png"), treeOf), null);
  assert.equal(asked, 1);
});

test("an address elsewhere, or a repository that can't be listed, is unknown rather than missing", async () => {
  const never = async () => assert.fail("not a repository of the site");
  assert.equal(await blobOf("https://user-images.githubusercontent.com/1/a.png", never), undefined);
  assert.equal(await blobOf("https://raw.githubusercontent.com/someone/ha-y/main/a.png", never), undefined);
  assert.equal(await blobOf("https://raw.githubusercontent.com/juju35/ha-y/v1.0.0/a.png", never), undefined);
  assert.equal(await blobOf(raw("ha-down", "a.png"), async () => null), undefined);
});
