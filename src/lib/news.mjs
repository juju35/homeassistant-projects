// What's new: the latest versions across the projects, from their changelogs. Plain module (no Astro import),
// unit-tested in test/news.test.mjs.

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/** First item of the version's Features list (or of its first list), as plain text, at most `max` characters. */
export function headline(html, max = 120) {
  const features = /<h\d[^>]*>[^<]*feature[^<]*<\/h\d>\s*<ul>\s*<li>([\s\S]*?)<\/li>/i.exec(html);
  const first = features ?? /<li>([\s\S]*?)<\/li>/i.exec(html) ?? /<p>([\s\S]*?)<\/p>/i.exec(html);
  if (!first) return "";
  // A nested list stays out of the line
  const t = text(first[1].split(/<ul>|<ol>/)[0]);
  return t.length > max ? `${t.slice(0, max - 1).replace(/[\s,.;:–-]+\S*$/, "")}…` : t;
}

const NOTABLE_HEADING = /<h\d[^>]*>[^<]*(?:feature|breaking)[^<]*<\/h\d>/i;
const NOTABLE_SECTION = /<h(\d)[^>]*>[^<]*(?:feature|breaking)[^<]*<\/h\1>([\s\S]*?)(?=<h\d[^>]*>|$)/gi;

/** True when a changelog version introduces features or breaking changes (fix-only patches return false). */
export function isNotable(html = "") {
  return NOTABLE_HEADING.test(html);
}

/** Number of items under Features / Breaking sections of a changelog version. */
export function featureCount(html = "") {
  let total = 0;
  for (const [, , body] of html.matchAll(NOTABLE_SECTION)) {
    total += (body.match(/<li>/gi) ?? []).length;
  }
  return total;
}

/** True for major version bumps (x.0.0), breaking changes, or multi-feature releases (2+ feature items). */
export function isMajorRelease(version = "", html = "") {
  if (/^\d+\.0\.0(?:[-+]|$)/.test(version.replace(/^v/, ""))) return true;
  if (/<h\d[^>]*>[^<]*breaking[^<]*<\/h\d>/i.test(html)) return true;
  return featureCount(html) >= 2;
}

/** Newest first (by `at`, the release time when known, else `date`), then by title; undated entries are left out. */
export function newest(items, n) {
  const key = (i) => i.at || i.date;
  return items
    .filter((i) => i.date)
    .sort((a, b) => b.date.localeCompare(a.date) || key(b).localeCompare(key(a)) || a.title.localeCompare(b.title))
    .slice(0, n);
}

/** Curated "What's new" selection: keeps only new projects and feature/breaking releases (never fix-only patches),
 *  putting new projects and major feature additions ahead of single-item minor updates on the same day. */
export function featured(items, n) {
  const key = (i) => i.at || i.date;
  const tier = (i) => (i.isNew || i.isMajor || isMajorRelease(i.version, i.html) ? 2 : 1);
  const count = (i) => i.features ?? featureCount(i.html);
  const seen = new Set();
  return items
    .filter((i) => i.date && (i.isNew || isNotable(i.html)))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        tier(b) - tier(a) ||
        count(b) - count(a) ||
        key(b).localeCompare(key(a)) ||
        a.title.localeCompare(b.title),
    )
    .filter((i) => {
      const id = i.project?.slug ?? i.title;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, n);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Atom feed of `items` ({ title, version, date, url, html }), newest first. */
export function atom({ id, title, link, self, updated, items }) {
  const entries = items.map(
    (i) => `  <entry>
    <id>${esc(i.url)}</id>
    <title>${esc(`${i.title} ${i.version}`)}</title>
    <link rel="alternate" href="${esc(i.url)}"/>
    <updated>${i.date}T00:00:00Z</updated>
    <summary>${esc(headline(i.html, 200))}</summary>
    <content type="html">${esc(i.html)}</content>
  </entry>`,
  );
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${esc(id)}</id>
  <title>${esc(title)}</title>
  <link rel="alternate" href="${esc(link)}"/>
  <link rel="self" href="${esc(self)}"/>
  <updated>${updated}</updated>
  <author><name>juju35</name></author>
${entries.join("\n")}
</feed>
`;
}
