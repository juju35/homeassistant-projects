import { test } from "node:test";
import assert from "node:assert/strict";
import { anchor, anchors, bodyOf, frontMatter, links, manualUrl, summary } from "../src/lib/manual-pages.mjs";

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

test("anchors of the sections, code blocks left out", () => {
  assert.equal(anchor("Roof &amp; <em>tariff</em>, step 2"), "roof-tariff-step-2");
  assert.deepEqual([...anchors("## The `panel`\n\n```yaml\n## not a title\n```\n### See [the tabs](panel.md)\n")], ["the-panel", "see-the-tabs"]);
});

test("a chapter keeps its address on the site, without its front matter", () => {
  assert.equal(manualUrl("ha-x", "alerts"), "/projects/ha-x/manual/alerts/");
  assert.equal(manualUrl("ha-x"), "/projects/ha-x/manual/");
  assert.match(bodyOf(PAGE), /^\s*> \[!SUMMARY\]/);
});
