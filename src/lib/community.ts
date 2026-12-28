// Where people talk about the projects: one GitHub Discussions space, on this repository, for every ha-* project.
// Bugs stay in the issues of each project's own repository, unless they are off there (`issues: false`).
export const COMMUNITY_REPO = "juju35/homeassistant-projects";
export const DISCUSSIONS = `https://github.com/${COMMUNITY_REPO}/discussions`;

/** GitHub's default Discussions categories (slugs), plus « Comments » for the comment threads of the site's pages. */
export type Category = "q-a" | "ideas" | "show-and-tell" | "general" | "announcements";
export const categoryUrl = (c: Category) => `${DISCUSSIONS}/categories/${c}`;

/** A new discussion in a category, its title pre-filled (the project's name, so the thread is easy to find). */
export const newDiscussion = (c: Category, title?: string) =>
  `${DISCUSSIONS}/new?category=${c}${title ? `&title=${encodeURIComponent(title)}` : ""}`;

/** Where a bug of a project is reported: the issues of its repository, or the discussions when they are off there. */
export const bugUrl = (p: { slug: string; title: string; issues?: boolean }) =>
  p.issues === false ? newDiscussion("q-a", `${p.title}: `) : `https://github.com/juju35/${p.slug}/issues/new/choose`;

/**
 * Giscus: the comment threads at the bottom of the project and roadmap pages, stored in the « Comments » category
 * (Announcement format, so only Giscus and the owner open threads). Ids from https://giscus.app once Discussions are
 * enabled and the Giscus app installed on the repository. While they are empty, the pages show the links alone.
 */
export const GISCUS = {
  repo: COMMUNITY_REPO,
  repoId: "R_kgDOVditow",
  category: "Comments",
  categoryId: "DIC_kwDOVdito84DN2ba",
};
export const giscusReady = () => Boolean(GISCUS.repoId && GISCUS.categoryId);
