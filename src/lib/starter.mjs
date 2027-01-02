// Starter (juju35/ha-starter) reads two files of this site, built here from projects.yaml, starter-rules.yaml and the
// changelogs: starter/catalog.json (every project and its detection rule) and starter/news.json (new projects and
// feature releases). Plain module (no Astro import), unit-tested in test/starter.test.mjs.

// Icons the site draws itself (no MDI name): the closest MDI icon, for Home Assistant's <ha-icon>.
const CUSTOM_ICONS = {
  proxmoxLogo: "mdi:server",
  renaultLogo: "mdi:car",
  familyLinkLogo: "mdi:account-child-circle",
  immichLogo: "mdi:image-multiple",
  matterLogo: "mdi:hexagon-multiple-outline",
  loadSheddingLogo: "mdi:transmission-tower-off",
  pelletStockLogo: "mdi:fire",
  waterSoftenerLogo: "mdi:water-sync",
  upsLogo: "mdi:battery-charging",
  routerLogo: "mdi:router-wireless",
  homeEfficiencyLogo: "mdi:home-lightbulb",
};

/** mdiFloorPlan → mdi:floor-plan; digits keep their own segment (mdiNumeric1Box → mdi:numeric-1-box). */
export function haIcon(name = "") {
  if (CUSTOM_ICONS[name]) return CUSTOM_ICONS[name];
  const words = name.replace(/^mdi/, "").match(/[A-Z][a-z]*|\d+/g) ?? ["home", "assistant"];
  return `mdi:${words.map((w) => w.toLowerCase()).join("-")}`;
}

const RULE_KEYS = new Set(["entities", "integrations", "entity_ids", "manufacturers", "min", "country", "domain", "card", "replaces"]);
const SCOPES = new Set(["home", "area", "entity", "device"]);
const TOKEN = /^[a-z0-9_]+(:[a-z0-9_]+)?$/;
const DOMAIN = /^[a-z0-9_]+$/;

/** Everything wrong in the rules (an empty list when they are fine), against the projects of the site. */
export function ruleErrors(rules, projects) {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  const errors = [];
  for (const [slug, rule] of Object.entries(rules ?? {})) {
    const p = bySlug.get(slug);
    if (!p) {
      errors.push(`${slug}: not a project of projects.yaml`);
      continue;
    }
    for (const key of Object.keys(rule)) if (!RULE_KEYS.has(key)) errors.push(`${slug}: unknown key ${key}`);
    for (const t of rule.entities ?? []) if (!TOKEN.test(t)) errors.push(`${slug}: entity token ${t}`);
    for (const d of [...(rule.integrations ?? []), ...(rule.replaces ?? [])]) if (!DOMAIN.test(d)) errors.push(`${slug}: domain ${d}`);
    for (const re of [...(rule.entity_ids ?? []), ...(rule.manufacturers ?? [])]) {
      try {
        new RegExp(re);
      } catch {
        errors.push(`${slug}: regular expression ${re}`);
      }
      // Python reads them too: no JavaScript-only syntax
      if (/\(\?<[=!]|\\[pPk]\{/.test(re)) errors.push(`${slug}: ${re} is not a Python regular expression`);
    }
    if (!["entities", "integrations", "entity_ids", "manufacturers"].some((k) => rule[k]?.length)) errors.push(`${slug}: matches nothing`);
    if (rule.min !== undefined && !(Number.isInteger(rule.min) && rule.min >= 1 && rule.min <= 50)) errors.push(`${slug}: min`);
    if (rule.country !== undefined && !/^[A-Z]{2}$/.test(rule.country)) errors.push(`${slug}: country`);
    if (rule.domain !== undefined && !DOMAIN.test(rule.domain)) errors.push(`${slug}: domain`);
    if (rule.card) {
      const { type, scope = "home", key } = rule.card;
      if (!(p.cardTypes ?? []).includes(type)) errors.push(`${slug}: card ${type} is not one of its cardTypes`);
      if (!SCOPES.has(scope)) errors.push(`${slug}: card scope ${scope}`);
      if (scope !== "home" && !(key && DOMAIN.test(key))) errors.push(`${slug}: a card per ${scope} needs a key`);
    }
  }
  return errors;
}

/** A sidebar panel: an integration that says so in its tagline or summary. */
export const hasPanel = (p) => p.kind === "integration" && /\bpanel\b/i.test(`${p.tagline ?? ""} ${p.summary ?? ""}`);

/** One project of starter/catalog.json. `image`: its hero (or first) screenshot's address. */
export function catalogProject(p, { rule, version, image }) {
  return {
    slug: p.slug,
    title: p.title,
    kind: p.kind,
    panel: hasPanel(p),
    with_card: Boolean(p.withCard) || (p.kind === "integration" && Boolean(p.cardTypes?.length)),
    category: p.category,
    icon: haIcon(p.icon),
    accent: p.accent,
    tagline: p.tagline,
    keywords: p.keywords ?? "",
    card_types: p.cardTypes ?? [],
    homeassistant: String(p.homeassistant ?? ""),
    image: image ?? null,
    version: version ?? null,
    ...(rule ? { rule } : {}),
  };
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/** The items of a changelog version's Features and Breaking changes sections, as plain text (nested lists left out). */
export function features(html = "", max = 8) {
  const out = [];
  for (const [, , body] of html.matchAll(/<h(\d)[^>]*>[^<]*(?:feature|breaking)[^<]*<\/h\1>([\s\S]*?)(?=<h\d[^>]*>|$)/gi)) {
    const list = body.match(/^\s*<ul>([\s\S]*)<\/ul>/i)?.[1] ?? body;
    let depth = 0;
    let start = -1;
    // Top-level <li> only
    for (const m of list.matchAll(/<(\/?)(li|ul|ol)\b[^>]*>/gi)) {
      const closing = m[1] === "/";
      const tag = m[2].toLowerCase();
      if (tag === "li" && !closing && depth === 0) start = m.index + m[0].length;
      if (tag !== "li") depth += closing ? -1 : 1;
      if (tag === "li" && closing && depth === 0 && start >= 0) {
        const item = text(list.slice(start, m.index).split(/<ul>|<ol>/i)[0]);
        if (item) out.push(item.length > 200 ? `${item.slice(0, 199)}…` : item);
        start = -1;
      }
    }
  }
  return out.slice(0, max);
}

/**
 * starter/news.json's items, newest first: each project created in the last `days` (kind "new", its creation day),
 * and each changelog version of that period that brings features or breaking changes (kind "release").
 * `projects`: [{ project, created, entries }] with the changelog entries { version, date, html }.
 */
export function newsItems(projects, { now = Date.now(), days = 90, isNotable, isMajor } = {}) {
  const from = new Date(now - days * 86_400_000).toISOString().slice(0, 10);
  const items = [];
  for (const { project, created, entries } of projects) {
    const day = (created ?? "").slice(0, 10);
    if (day && day >= from) items.push({ slug: project.slug, kind: "new", date: day, version: null, major: false, features: [] });
    for (const e of entries ?? []) {
      if (!e.date || e.date < from || !isNotable(e.html)) continue;
      items.push({
        slug: project.slug,
        kind: "release",
        date: e.date,
        version: e.version,
        major: isMajor(e.version, e.html),
        features: features(e.html),
      });
    }
  }
  return items.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
