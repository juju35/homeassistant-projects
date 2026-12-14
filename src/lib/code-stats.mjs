// Code statistics of the projects (src/data/code-stats.json, written by scripts/code-stats.mjs).

/** Category of one file, from its path inside the repo and the language cloc found. */
export function category(path, language) {
  const p = path.toLowerCase();
  if (/(^|\/)tests?\/|\.test\.|\.spec\.|(^|\/)test_/.test(p)) return "tests";
  if (language === "Markdown") return "docs";
  if (/(^|\/)(i18n|translations|strings)\//.test(p)) return "i18n";
  if (p.startsWith("src/shared/")) return "shared";
  if (["JavaScript", "TypeScript", "CSS", "HTML", "Astro"].includes(language)) return "frontend";
  if (language === "Python") return "python";
  return "config";
}

/** The categories, in the order of the stats page, with their label and colour. */
export const CATEGORIES = [
  { id: "frontend", label: "Cards & panels (JS)", color: "#03a9f4" },
  { id: "python", label: "Integrations (Python)", color: "#ffc107" },
  { id: "shared", label: "Shared modules", color: "#00bcd4" },
  { id: "tests", label: "Tests", color: "#4caf50" },
  { id: "i18n", label: "Translations", color: "#9c27b0" },
  { id: "docs", label: "Documentation", color: "#ff9800" },
  { id: "config", label: "Config & data", color: "#9e9e9e" },
];

/** Lines a project's own logic is made of: the card/panel and integration code, without tests or translations. */
export const ownCode = (r) => r.frontend + r.python + r.shared;

/** Totals of a list of rows, every numeric field summed and the languages merged. */
export function totals(rows) {
  const t = { files: 0, lines: 0, comments: 0, languages: {} };
  for (const c of CATEGORIES) t[c.id] = 0;
  for (const r of rows) {
    for (const k of Object.keys(t)) if (k !== "languages") t[k] += r[k] ?? 0;
    for (const [l, n] of Object.entries(r.languages ?? {})) t.languages[l] = (t.languages[l] ?? 0) + n;
  }
  return t;
}
