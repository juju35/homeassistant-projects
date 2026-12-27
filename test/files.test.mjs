// GitHub's outages (src/lib/files.ts, trees.ts): what is already known needs no request, git takes over from
// raw.githubusercontent.com, and the last build's list from a repository that can't be read.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchFile, fetchText } from "../src/lib/files.ts";
import { load, retried } from "../src/lib/trees.ts";

const url = "https://raw.githubusercontent.com/juju35/ha-x/main/README.md";
let n = 0;
const known = () => ({ hash: `test-${++n}`, slug: "ha-x", url: "https://raw.test/c0ffee/README.md" });
const down = () => { const f = async () => (f.calls++, new Response("", { status: 503 })); f.calls = 0; return f; };
const never = async () => assert.fail("not needed");
const fast = { what: "x README", delay: 0 };

test("raw.githubusercontent.com answering 503: git gives the file", async () => {
  const fetchImpl = down();
  const content = await fetchFile(url, { ...fast, find: async () => known(), fetchImpl, viaGit: async () => Buffer.from("from git") });
  assert.equal(content.toString(), "from git");
  assert.equal(fetchImpl.calls, 3);
});

test("neither host answers: the build stops with the reason, unless told to go on", async () => {
  const opts = { ...fast, find: async () => known(), fetchImpl: down(), viaGit: async () => { throw new Error("down"); } };
  await assert.rejects(fetchFile(url, opts), /x README: .*HTTP 503, \d attempts/);
  assert.equal(await fetchFile(url, { ...opts, tolerant: true }), null);
});

test("a file missing from the list isn't asked for", async () => {
  assert.equal(await fetchFile(url, { ...fast, optional: true, find: async () => null, fetchImpl: never }), null);
});

test("a repository that isn't listed is read as before", async () => {
  const fetchImpl = async (u) => new Response(u);
  assert.equal(await fetchText(url, { ...fast, find: async () => undefined, fetchImpl, viaGit: never }), url);
});

test("a text with the same content is asked for once", async () => {
  const blob = known();
  const opts = { ...fast, find: async () => blob, viaGit: never };
  assert.equal(await fetchText(url, { ...opts, fetchImpl: async () => new Response("été") }), "été");
  assert.equal(await fetchText(url, { ...opts, fetchImpl: never }), "été");
});

test("a repository out of reach keeps the list of the last build; never read, it has none", async () => {
  const fail = async () => { throw new Error("HTTP 503\nmore"); };
  assert.equal(await load("ha-test-new", fail), null);
  const tree = { commit: "c0ffee", files: new Map([["a.png", "1"]]) };
  assert.deepEqual(await load("ha-test-known", async () => tree), tree);
  assert.deepEqual(await load("ha-test-known", fail), tree);
});

test("a failure is tried again, a few times", async () => {
  let calls = 0;
  assert.equal(await retried(async () => { if (++calls < 3) throw new Error("503"); return "ok"; }, 4, 0), "ok");
  await assert.rejects(retried(async () => { throw new Error("503"); }, 2, 0), /503/);
});
