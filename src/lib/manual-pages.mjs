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
