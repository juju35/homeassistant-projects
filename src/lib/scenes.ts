// The illustrated headers: one place per category, drawn by scripts/scenes.py into public/scenes/<place>-light.svg and
// <place>-dark.svg (1168×90, transparent). Used by Scene.astro and by the presentation video (video/build.py).

export interface Place {
  /** Under the open sky (blue by day, navy at night), or a room whose wall takes the category's colour. */
  outdoor: boolean;
  /** The ground bar (global.css, .ground-*). */
  ground: "grass" | "road" | "wood" | "tile" | "dark";
  /** Centre of the main subject, in the picture's pixels: the part shown on a phone. */
  focus: number;
}

export const PLACES: Record<string, Place> = {
  climate: { outdoor: true, ground: "grass", focus: 1000 },
  energy: { outdoor: true, ground: "grass", focus: 842 },
  home: { outdoor: true, ground: "grass", focus: 850 },
  outdoor: { outdoor: true, ground: "grass", focus: 976 },
  security: { outdoor: true, ground: "tile", focus: 928 },
  appliances: { outdoor: false, ground: "tile", focus: 836 },
  network: { outdoor: false, ground: "wood", focus: 1000 },
  servers: { outdoor: false, ground: "dark", focus: 869 },
  car: { outdoor: true, ground: "road", focus: 945 },
  family: { outdoor: true, ground: "road", focus: 797 },
  everyday: { outdoor: true, ground: "road", focus: 770 },
  maintenance: { outdoor: false, ground: "wood", focus: 780 },
  themes: { outdoor: false, ground: "wood", focus: 950 },
  // The News page: the postman at the garden gate
  post: { outdoor: true, ground: "road", focus: 868 },
  // The 404 page
  lost: { outdoor: true, ground: "grass", focus: 922 },
};
