// Who lives where in the street of the contributions page: the drawings of scripts/street.py (public/scenes/street/) with
// their size, the house of each contributor (taller with the projects helped) and what stands beside it.

/** Width and height of each drawing, in its own units, and how many of these make one unit of the street. */
const DRAWINGS: Record<string, [number, number, number]> = {
  farmhouse: [640, 330, 0.385], longhouse: [665, 352, 0.37], pub: [356, 242, 0.66],
  "cottage-0": [202, 199, 1], "cottage-1": [196, 196, 1], "cottage-2": [204, 200, 1], "cottage-3": [208, 201, 1], "cottage-4": [198, 197, 1],
  "town-0": [200, 250, 1], "town-1": [192, 246, 1], "town-2": [204, 252, 1], "town-3": [196, 248, 1], "town-4": [202, 251, 1],
  "tall-0": [192, 298, 1], "tall-1": [196, 300, 1], "tall-2": [190, 298, 1],
  cherry: [224, 226, 0.95], green: [208, 218, 1], cypress: [30, 132, 1.5], lavender: [124, 42, 0.8], hydrangea: [78, 44, 0.8],
  lamp: [56, 322, 0.56], retriever: [156, 144, 0.36], tulips: [172, 146, 0.3],
};
const BY_HEIGHT = [
  ["cottage-3", "pub", "cottage-1", "farmhouse", "cottage-0", "longhouse", "cottage-4", "cottage-2"],
  ["town-0", "town-2", "town-1", "town-3", "town-4"],
  ["tall-0", "tall-2", "tall-1"],
];
/** Behind the house on its right, then in front of it on either side. */
const AROUND: [string | null, string | null, string | null][] = [
  ["cherry", "lamp", null], [null, "hydrangea", "retriever"], ["green", null, "lavender"], ["cypress", "lamp", "tulips"], [null, "lavender", null],
  ["green", "tulips", null], ["cherry", null, "hydrangea"], [null, "lamp", "lavender"], ["cypress", "retriever", null],
];

export interface Drawing {
  name: string;
  /** In the street's units (CSS multiplies them by --k). */
  w: number;
  h: number;
}
const drawing = (name: string): Drawing => {
  const [w, h, k] = DRAWINGS[name];
  return { name, w: Math.round(w * k), h: Math.round(h * k) };
};

/** The plots of a street, for the number of projects each neighbour helped, in order: no two alike side by side. */
export function plots(helped: number[]) {
  const used = [0, 0, 0];
  return helped.map((n, i) => {
    const level = Math.min(3, Math.max(1, n)) - 1;
    const list = BY_HEIGHT[level];
    const [behind, left, right] = AROUND[i % AROUND.length].map((x) => (x ? drawing(x) : null));
    return { house: drawing(list[used[level]++ % list.length]), behind, left, right };
  });
}

/** The two pictures of a drawing, day and night, for the .st class. */
export const scene = (name: string) => {
  const url = (mode: string) => `url(${import.meta.env.BASE_URL}scenes/street/${name}-${mode}.svg)`;
  return `--l:${url("light")};--d:${url("dark")}`;
};

/** The sky, the lawn and its flowers, day and night, for the .land class. */
export const LAND = ["sky", "garden", "edge"]
  .flatMap((n) => [["l", "light"], ["d", "dark"]].map(([k, mode]) => `--${n}-${k}:url(${import.meta.env.BASE_URL}scenes/street/${n}-${mode}.svg)`))
  .join(";");
