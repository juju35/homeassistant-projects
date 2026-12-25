import { test } from "node:test";
import assert from "node:assert/strict";
import { frontMatter, links, summary } from "../src/lib/manual-pages.mjs";

const PAGE = `---
title: "Alerts: when and why"
order: 4                      # place in the menu
icon: mdiBellOutline
subtitle: Be told when something goes wrong, once a day at most
---

> [!SUMMARY]
> One **page** for
> everything.
>
> A second paragraph.

See [the panel](panel.md#tabs), [YAML](yaml.md), [the panel again](panel.md) and [a site](https://example.com/x.md).
<a class="btn" href="getting-started.md">Start</a>
`;

test("front matter of a manual's page", () => {
  assert.deepEqual(frontMatter(PAGE), { title: "Alerts: when and why", subtitle: "Be told when something goes wrong, once a day at most", icon: "mdiBellOutline", order: 4 });
  assert.equal(frontMatter("# No front matter").order, 99);
});

test("the summary is its first paragraph", () => {
  assert.equal(summary(PAGE), "One **page** for everything.");
  assert.equal(summary("nothing"), "");
});

test("links to the other pages, once each", () => {
  assert.deepEqual(links(PAGE), ["panel.md", "yaml.md", "getting-started.md"]);
});
