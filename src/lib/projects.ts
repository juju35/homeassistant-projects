import { load } from "js-yaml";
import * as mdi from "@mdi/js";
import raw from "../data/projects.yaml?raw";

export const OWNER = "juju35";

export interface Shot {
  src: string;
  dark?: string;
  caption?: string;
  /** Tab of the gallery this screenshot is shown under (one card or variant per tab). */
  group?: string;
}

export interface Category {
  id: string;
  label: string;
  icon: string;
  /** Colour of the category (icon pastille, tint of its illustrated header). */
  accent: string;
}

/** A few projects that go together for one need, shown as a tile on the home page. */
export interface Pack {
  id: string;
  label: string;
  icon: string;
  accent: string;
  blurb: string;
  /** Slugs of projects, in the order shown. */
  projects: string[];
}

export interface Project {
  slug: string;
  title: string;
  kind: "card" | "integration" | "theme";
  withCard?: boolean;
  category: string;
  icon: string;
  accent: string;
  tagline: string;
  summary: string;
  highlights: string[];
  homeassistant: string;
  /** Extra search terms: brands, integration domains, synonyms. */
  keywords?: string;
  /** Other projects this one works with, and why (shown on both sides). */
  worksWith?: { slug: string; why: string }[];
  cardTypes?: string[];
  hero?: Shot;
  screenshots?: Shot[];
  animations?: Shot[];
  /** Still being built: a "work in progress" ribbon on its tile and a banner on its page. */
  wip?: boolean;
  /** false: the issues of its repository are off, its bugs go to the discussions. */
  issues?: boolean;
  /** What works already and what is missing, shown in the banner. */
  wipNote?: string;
  /** Address of the project's user manual; its chapters are read on this site (src/lib/manual.ts). */
  manual?: string;
  /** A page of its own to browse what the project offers, linked under « What it does ». */
  browse?: { label: string; url: string };
}

export interface Contributor {
  /** GitHub login. */
  login: string;
  contribution: string;
  /** Slug of the project it went into, when it is about one project. */
  project?: string;
}

const data = load(raw) as { categories: Category[]; packs?: Pack[]; projects: Project[]; contributors?: Contributor[] };

export const categories = data.categories;
export const projects = data.projects;
export const contributors = data.contributors ?? [];
export const packs = data.packs ?? [];

/** One entry per person, with every contribution in the order of the list (a person may contribute several times). */
export const contributorsByLogin = (list: Contributor[] = contributors) => {
  const people = new Map<string, { login: string; items: Omit<Contributor, "login">[] }>();
  for (const { login, ...item } of list) {
    const key = login.toLowerCase();
    if (!people.has(key)) people.set(key, { login, items: [] });
    people.get(key)!.items.push(item);
  }
  return [...people.values()];
};

/** Screenshots and animations of a project, the hero included. */
export const shotCount = (p: Project) => (p.hero ? 1 : 0) + (p.screenshots?.length ?? 0) + (p.animations?.length ?? 0);
/** The page shows a gallery unless its only capture is the hero (same rule as Gallery.astro). */
export const hasGallery = (p: Project) => shotCount(p) > 1 || (shotCount(p) === 1 && !p.hero);

export const repoUrl = (p: Project) => `https://github.com/${OWNER}/${p.slug}`;

export const shotUrl = (p: Project, file: string) =>
  `https://raw.githubusercontent.com/${OWNER}/${p.slug}/main/screenshots/${file}`;

// The Marketplace category of a project: an integration, a theme, or (for a card) a dashboard plugin.
export const marketplaceCategory = (p: Project) =>
  p.kind === "integration" ? "integration" : p.kind === "theme" ? "theme" : "plugin";

// Opens the "add from link" dialog of the Marketplace on the visitor's instance.
export const marketplaceUrl = (p: Project) =>
  `https://my.home-assistant.io/redirect/marketplace_repository/?owner=${OWNER}&repository=${p.slug}&category=${marketplaceCategory(p)}`;

// Icons Material Design Icons doesn't have, drawn on the same 24 × 24 grid (the Matter logo, from the card's own icon).
const CUSTOM_ICONS: Record<string, string> = {
  // The Proxmox and Renault marks, as drawn in the integration icons of ha-proxmox and ha-renault-picture
  proxmoxLogo: "M4.928 1.825c-1.09.553-1.09.64-.07 1.78 5.655 6.295 7.004 7.782 7.107 7.782.139.017 7.971-8.542 8.058-8.801.034-.07-.208-.312-.519-.536-.415-.312-.864-.433-1.712-.467-1.59-.104-2.144.242-4.115 2.455-.899 1.003-1.66 1.833-1.66 1.833-.017 0-.76-.813-1.642-1.798S8.473 2.1 8.127 1.91c-.796-.45-2.421-.484-3.2-.086zM1.297 4.367C.45 4.695 0 5.007 0 5.248c0 .121 1.331 1.678 2.94 3.459 1.625 1.78 2.939 3.268 2.939 3.302 0 .035-1.331 1.522-2.94 3.303C1.314 17.11.017 18.683.035 18.822c.086.467 1.504 1.055 2.541 1.055 1.678-.018 2.058-.312 5.603-4.202 1.78-1.954 3.233-3.614 3.233-3.666 0-.069-1.435-1.694-3.199-3.63-2.3-2.508-3.423-3.632-3.96-3.874-.812-.398-2.126-.467-2.956-.138zm18.467.12c-.502.26-1.764 1.505-3.943 3.891-1.763 1.937-3.199 3.562-3.199 3.631 0 .07 1.453 1.712 3.234 3.666 3.544 3.89 3.925 4.184 5.602 4.202 1.038 0 2.455-.588 2.542-1.055.017-.156-1.28-1.712-2.905-3.493-1.608-1.78-2.94-3.285-2.94-3.32 0-.034 1.332-1.539 2.94-3.32C22.72 6.91 24.017 5.352 24 5.214c-.087-.45-1.366-.968-2.473-1.038-.795-.034-1.21.035-1.763.312zM7.954 16.973c-2.144 2.369-3.908 4.374-3.943 4.46-.034.07.208.312.52.537.414.311.864.432 1.711.467 1.574.103 2.161-.26 4.15-2.508.864-.968 1.608-1.78 1.625-1.78s.761.812 1.643 1.798c2.023 2.248 2.559 2.576 4.132 2.49.848-.035 1.297-.156 1.712-.467.311-.225.553-.467.519-.536-.087-.26-7.92-8.819-8.058-8.801-.069 0-1.867 1.954-4.011 4.34z",
  renaultLogo: "M17.463 11.99l-4.097-7.692-.924 1.707 3.213 5.985-5.483 10.283L4.69 11.99 11.096 0H9.27L2.882 11.99 9.269 24h1.807zm3.655 0L14.711 0h-1.807L6.517 11.99l4.117 7.712.904-1.707-3.193-6.005 5.463-10.263L19.29 11.99 12.904 24h1.807Z",
  // The Family Link kite, as drawn in ha-family-link's icon set (family_link:logo)
  familyLinkLogo: "M11.62,1.05 L11.22,1.22 L11.00,1.39 L2.98,8.74 L2.75,9.01 L2.59,9.33 L11.62,8.65 Z M21.41,9.33 L21.25,9.01 L21.05,8.77 L13.00,1.39 L12.71,1.18 L12.38,1.05 L12.38,8.65 Z M17.93,14.99 L21.23,10.68 L21.39,10.39 L21.48,10.10 L12.38,9.41 L12.38,14.64 Z M2.52,10.10 L2.66,10.51 L2.81,10.74 L6.07,14.99 L11.62,14.64 L11.62,9.41 Z M12.38,21.72 L12.86,21.50 L13.12,21.26 L17.38,15.72 L12.38,15.40 Z M6.62,15.72 L10.88,21.26 L11.21,21.55 L11.62,21.72 L11.62,15.40 Z M1.96,18.06 L1.66,18.18 L1.45,18.32 L1.27,18.50 L1.00,18.87 L2.44,19.22 L3.27,20.39 L4.13,19.22 L6.54,22.46 L6.85,22.75 L7.14,22.90 L7.39,22.97 L7.64,23.00 L11.31,22.98 L11.64,22.89 L11.93,22.73 L12.18,22.50 L12.43,22.18 L12.09,22.22 L11.77,22.21 L11.38,22.12 L11.08,21.99 L10.80,21.81 L10.61,21.63 L10.00,20.85 L9.35,21.70 L7.01,18.54 L6.70,18.26 L6.40,18.10 L6.16,18.03 L5.91,18.00 L2.37,18.00 Z",
  // Immich's pinwheel, as drawn in ha-immich-card's own icon (images/icon.svg)
  immichLogo:
    "M12,2.2C13.9,2.2 15.3,3.8 15.3,5.6C15.3,7.3 14.3,9 12,11.2C9.7,9 8.7,7.3 8.7,5.6C8.7,3.8 10.1,2.2 12,2.2M21.8,12C21.8,13.9 20.2,15.3 18.4,15.3C16.7,15.3 15,14.3 12.8,12C15,9.7 16.7,8.7 18.4,8.7C20.2,8.7 21.8,10.1 21.8,12M12,21.8C10.1,21.8 8.7,20.2 8.7,18.4C8.7,16.7 9.7,15 12,12.8C14.3,15 15.3,16.7 15.3,18.4C15.3,20.2 13.9,21.8 12,21.8M2.2,12C2.2,10.1 3.8,8.7 5.6,8.7C7.3,8.7 9,9.7 11.2,12C9,14.3 7.3,15.3 5.6,15.3C3.8,15.3 2.2,13.9 2.2,12Z",
  // The header icons of ha-ups-card, ha-router-card and ha-home-efficiency-card (images/icon.svg)
  upsLogo:
    "M16 20H8V6h8m.67-2H15V2H9v2H7.33A1.33 1.33 0 006 5.33v15.34C6 21.4 6.6 22 7.33 22h9.34A1.33 1.33 0 0018 20.67V5.33C18 4.6 17.4 4 16.67 4M11 18v-4H9l4-7v4h2l-4 7z",
  routerLogo:
    "M5,13H6.1V5A0.9,0.9 0 0,1 7.9,5V13H11.1V8A0.9,0.9 0 0,1 12.9,8V13H16.1V5A0.9,0.9 0 0,1 17.9,5V13H19A2,2 0 0,1 21,15V18A2,2 0 0,1 19,20H5A2,2 0 0,1 3,18V15A2,2 0 0,1 5,13ZM7,15.4A1.1,1.1 0 0,0 7,17.6A1.1,1.1 0 0,0 7,15.4ZM10.5,15.4A1.1,1.1 0 0,0 10.5,17.6A1.1,1.1 0 0,0 10.5,15.4Z",
  homeEfficiencyLogo:
    "M12,3L2,12H5V20H19V12H22L12,3M12,8.5A3.5,3.5 0 0,1 15.5,12C15.5,13.5 14.5,14.8 13.2,15.3V17.5H10.8V15.3C9.5,14.8 8.5,13.5 8.5,12A3.5,3.5 0 0,1 12,8.5Z",
  // The lightning bolt on pause of ha-load-shedding-card (images/icon.svg)
  loadSheddingLogo: "M12.4 2.2L3 14H9.2L8 22L14.6 14.4V10.4H10.8L14 3.4ZM16.4 10.5H18.6V18.5H16.4ZM20.2 10.5H22.4V18.5H20.2Z",
  // The bags on their pallet of ha-pellet-stock-card (images/icon.svg)
  pelletStockLogo:
    "M10.15,2.5H13.85A1.2,1.2 0 0,1 15.05,3.7V5.5A1.2,1.2 0 0,1 13.85,6.7H10.15A1.2,1.2 0 0,1 8.95,5.5V3.7A1.2,1.2 0 0,1 10.15,2.5ZM6.8,7.3H10.5A1.2,1.2 0 0,1 11.7,8.5V10.3A1.2,1.2 0 0,1 10.5,11.5H6.8A1.2,1.2 0 0,1 5.6,10.3V8.5A1.2,1.2 0 0,1 6.8,7.3ZM13.5,7.3H17.2A1.2,1.2 0 0,1 18.4,8.5V10.3A1.2,1.2 0 0,1 17.2,11.5H13.5A1.2,1.2 0 0,1 12.3,10.3V8.5A1.2,1.2 0 0,1 13.5,7.3ZM3.45,12.1H7.15A1.2,1.2 0 0,1 8.35,13.3V15.1A1.2,1.2 0 0,1 7.15,16.3H3.45A1.2,1.2 0 0,1 2.25,15.1V13.3A1.2,1.2 0 0,1 3.45,12.1ZM10.15,12.1H13.85A1.2,1.2 0 0,1 15.05,13.3V15.1A1.2,1.2 0 0,1 13.85,16.3H10.15A1.2,1.2 0 0,1 8.95,15.1V13.3A1.2,1.2 0 0,1 10.15,12.1ZM16.85,12.1H20.55A1.2,1.2 0 0,1 21.75,13.3V15.1A1.2,1.2 0 0,1 20.55,16.3H16.85A1.2,1.2 0 0,1 15.65,15.1V13.3A1.2,1.2 0 0,1 16.85,12.1ZM1.5,17H22.5V18.6H20.5V21.5H17.5V18.6H13.5V21.5H10.5V18.6H6.5V21.5H3.5V18.6H1.5Z",
  // The resin bottle and the salt tank of ha-water-softener-card (images/icon.svg)
  waterSoftenerLogo:
    "M3.7,3H6.3A0.7,0.7 0 0,1 7,3.7V4.7A0.7,0.7 0 0,1 6.3,5.4H3.7A0.7,0.7 0 0,1 3,4.7V3.7A0.7,0.7 0 0,1 3.7,3ZM3.8,6H6.2A1.8,1.8 0 0,1 8,7.8V19.2A1.8,1.8 0 0,1 6.2,21H3.8A1.8,1.8 0 0,1 2,19.2V7.8A1.8,1.8 0 0,1 3.8,6ZM10.8,7H21.2A0.8,0.8 0 0,1 22,7.8V8.4A0.8,0.8 0 0,1 21.2,9.2H10.8A0.8,0.8 0 0,1 10,8.4V7.8A0.8,0.8 0 0,1 10.8,7ZM12.2,10H19.8A1.6,1.6 0 0,1 21.4,11.6V19.4A1.6,1.6 0 0,1 19.8,21H12.2A1.6,1.6 0 0,1 10.6,19.4V11.6A1.6,1.6 0 0,1 12.2,10ZM12.3,11.5V15L14.5,13.4L16.6,15L18.2,13.8L19.7,15V11.5Z",
  matterLogo:
    "M7.13 6.3c1.01 0.82 2.21 1.37 3.48 1.6V1.07l1.39-0.8 1.39 0.8v6.83c1.28-0.23 2.48-0.78 3.49-1.6l2.53 1.45c-4.11 4.06-10.71 4.06-14.82 0z m3.07 17.43C11.66 18.14 8.35 12.42 2.78 10.9v2.92c1.21 0.46 2.29 1.23 3.13 2.22L0 19.45v1.6l1.39 0.8 5.91-3.41c0.44 1.22 0.56 2.54 0.36 3.82z m11.03-12.83C15.66 12.42 12.36 18.15 13.82 23.73l2.53-1.46c-0.21-1.28-0.08-2.6 0.36-3.82l5.9 3.4 1.39-0.8v-1.6l-5.91-3.41c0.84-0.99 1.92-1.76 3.13-2.23z",
};

export const icon = (name: string): string =>
  CUSTOM_ICONS[name] ?? (mdi as Record<string, string>)[name] ?? mdi.mdiHomeAssistant;

// A dashboard plugin with no card type of its own (the dashboard headers) is a plugin, not a card.
export const kindLabel = (p: Project) =>
  p.kind === "card"
    ? p.cardTypes?.length
      ? "Lovelace card"
      : "Dashboard plugin"
    : p.kind === "theme"
      ? "Theme"
      : p.withCard
        ? "Integration + card"
        : "Integration";

// "mini-card-zoom-dark.png" -> "Mini card zoom"
export const caption = (s: Shot) =>
  s.caption ||
  s.src
    .replace(/\.\w+$/, "")
    .replace(/-dark$/, "")
    .replace(/-/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

export const categoryOf = (p: Project) => categories.find((c) => c.id === p.category)!;
