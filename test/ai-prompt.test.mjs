// The AI assistant prompts: the home page's, and each project page's, written for its kind.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { HOME_PROMPT, projectPrompt } from "../src/lib/ai-prompt.ts";

const { projects } = load(readFileSync(new URL("../src/data/projects.yaml", import.meta.url), "utf8"));
const bySlug = (s) => projects.find((p) => p.slug === s);

test("every prompt starts with the backup, and never mentions IPTV", () => {
  assert.match(HOME_PROMPT, /1\. Before changing anything, ask me to make a full Home Assistant backup/);
  for (const p of projects) {
    const text = projectPrompt(p);
    assert.match(text, /\n1\. Before changing anything, ask me to make a full Home Assistant backup/, p.slug);
    assert.match(text, new RegExp(`Add from link, paste https://github\\.com/juju35/${p.slug} `), p.slug);
    assert.match(text, new RegExp(`needs ${p.homeassistant.replaceAll(".", "\\.")} or newer`), p.slug);
    assert.doesNotMatch(text, /iptv/i, p.slug);
  }
});

test("a card: Dashboard category, its card types, new dashboards only", () => {
  const text = projectPrompt(bySlug("ha-climate-air-card"), ["Smart Comfort"]);
  assert.match(text, /\(category Dashboard\), download it, then reload the browser/);
  assert.match(text, /custom:climate-air-purifier-mini-card/);
  assert.match(text, /Never modify or overwrite my existing dashboards/);
  assert.match(text, /It also works with Smart Comfort \(juju35\)/);
  assert.doesNotMatch(text, /Devices & services/);
});

test("an integration: restart, Devices & services, no secret in the chat; its cards when it has some", () => {
  const withCard = projectPrompt(bySlug("ha-smart-comfort"));
  assert.match(withCard, /\(category Integration\), download it, then restart Home Assistant/);
  assert.match(withCard, /Devices & services > Add integration > Smart Comfort/);
  assert.match(withCard, /Never ask me to paste passwords/);
  assert.match(withCard, /User manual: https:\/\/juju35\.github\.io\/homeassistant-projects\/projects\/ha-smart-comfort\/manual\//);
  assert.match(withCard, /custom:smart-comfort-card/);
  const noCard = projectPrompt(bySlug("ha-tapo"));
  assert.doesNotMatch(noCard, /Card types|dashboard/i);
});

test("a theme: Theme category, the user's own profile only", () => {
  const text = projectPrompt(bySlug("ha-seasons"));
  assert.match(text, /\(category Theme\)/);
  assert.match(text, /for my own user only/);
  assert.doesNotMatch(text, /Card types|Devices & services/);
});
