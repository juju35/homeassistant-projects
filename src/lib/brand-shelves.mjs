// The brands page's shelves: one aisle per category, each brand in one aisle only. Plain module, unit-tested in
// test/brand-shelves.test.mjs.

/** The aisle of the brands found all around the house (Matter, Shelly, ZHA…). */
export const EVERYWHERE = "everywhere";
/** From this many categories, a brand belongs to the whole house rather than to one of them. */
const MANY = 4;

/** The aisle of a brand: the category with most of its projects; on a tie the smallest category, more telling.
 *  `projects` are the brand's ({ category }), `sizes` the number of projects of each category. */
export function aisle(projects, sizes) {
  const n = new Map();
  for (const { category } of projects) n.set(category, (n.get(category) ?? 0) + 1);
  if (n.size >= MANY) return EVERYWHERE;
  return [...n].sort((a, b) => b[1] - a[1] || (sizes[a[0]] ?? 0) - (sizes[b[0]] ?? 0) || a[0].localeCompare(b[0]))[0][0];
}

/** The brands of an aisle as they stand on its shelves: the most supported first, then by name. */
export const shelved = (brands) =>
  [...brands].sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));
