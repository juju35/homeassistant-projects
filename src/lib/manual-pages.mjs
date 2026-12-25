// Reads the pages of a user manual (docs/content/*.md of the project's repository, the format of every ha-* user guide:
// see its docs/README.md). Plain module, unit-tested in test/manual.test.mjs.

/** The front matter of a page: its place in the menu, title, icon and one-line subtitle. */
export function frontMatter(md) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(md)?.[1] ?? "";
  const get = (key) => {
    const v = new RegExp(`^${key}:[ \\t]*(.*)$`, "m").exec(block)?.[1].trim() ?? "";
    return /^(["']).*\1$/.test(v) ? v.slice(1, -1) : v.replace(/\s+#.*$/, "");
  };
  return { title: get("title"), subtitle: get("subtitle"), icon: get("icon"), order: Number.parseInt(get("order"), 10) || 99 };
}

/** The « in short » of a page (> [!SUMMARY]), in Markdown. */
export function summary(md) {
  const m = /^> ?\[!SUMMARY\][^\n]*\n((?:>[^\n]*(?:\n|$))+)/m.exec(md);
  return m ? m[1].replace(/^> ?/gm, "").trim().split(/\n\s*\n/)[0].replace(/\n/g, " ") : "";
}

/** The other pages of the manual a page links to (page.md, page.md#anchor). */
export const links = (md) => [...new Set([...md.matchAll(/(?:\]\(|href=")([\w-]+\.md)(?=[)#"])/g)].map((m) => m[1]))];

/** Prefix of the ids of a chapter's headings, so they never collide with the page's own. */
export const MANUAL_PREFIX = "m-";

/** Address of a chapter on this site ("" for the welcome page). */
export const manualUrl = (slug, page = "") => `${import.meta.env?.BASE_URL ?? "/"}projects/${slug}/manual/${page ? `${page}/` : ""}`;

/** A chapter without its front matter. */
export const bodyOf = (md) => md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");

/** The anchor of a heading, as the guides of the projects make it (docs/src/lib/guide.mjs of each repository). */
export const anchor = (html) =>
  html.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z0-9#]+;/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");

/** The anchors of a chapter's sections, from its Markdown (headings inside code blocks left out). */
export const anchors = (md) =>
  new Set([...md.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").matchAll(/^#{2,4} +(.+?) *#*$/gm)].map((m) => anchor(m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, ""))));
