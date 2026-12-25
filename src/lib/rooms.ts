// The rooms of the house (drawn by scripts/house.py, src/assets/house/): which categories live in each, and the part of
// the picture shown on a phone. The home page stacks them (House.astro); a project's page opens in its own (ProjectRoom.astro).
export interface Room {
  title: string;
  places: string[];
  /** Left edge and width of the part shown on a phone, out of 1092. */
  view: [number, number];
}
export const ROOMS: Record<string, Room> = {
  attic: { title: "Under the roof", places: ["climate", "energy"], view: [446, 424] },
  upstairs: { title: "Upstairs", places: ["home", "family"], view: [16, 430] },
  living: { title: "Living room", places: ["appliances", "outdoor", "everyday"], view: [372, 440] },
  kitchen: { title: "Kitchen and garage", places: ["car", "maintenance"], view: [640, 452] },
  cellar: { title: "Cellar", places: ["servers", "network", "security"], view: [246, 440] },
  // On the home page the workshop tells who makes the projects: its paint pots suit the themes
  workshop: { title: "The workshop", places: ["themes"], view: [352, 436] },
};

/** The room a category lives in. */
export function roomOf(category: string) {
  const id = Object.keys(ROOMS).find((r) => ROOMS[r].places.includes(category));
  if (!id) throw new Error(`Rooms: no room for the category ${category} in src/lib/rooms.ts`);
  return { id, ...ROOMS[id] };
}
