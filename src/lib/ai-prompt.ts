// Ready-made prompts for an AI assistant: the home page's (move the dashboards to the ha-* projects) and each
// project page's (install and set up this project), written for the kind of project (card, integration, theme).

export const SITE = "https://juju35.github.io/homeassistant-projects/";
const GITHUB = "https://github.com/juju35";

const BACKUP =
  "Before changing anything, ask me to make a full Home Assistant backup (Settings > System > Backups > Back up now) and to download it. Wait until I confirm it is done.";

export const HOME_PROMPT = [
  "Help me adapt my Home Assistant dashboards to use the juju35 Home Assistant projects (cards, integrations, themes).",
  "",
  `1. ${BACKUP}`,
  "2. Never modify or overwrite my existing Home Assistant dashboards: create new Home Assistant dashboards instead.",
  "3. Ask me which devices and integrations I have, then suggest the matching juju35 cards and how to install them from the Marketplace.",
  "4. Give me the YAML of each new dashboard, ready to paste.",
  "",
  `Website: ${SITE}`,
  `GitHub projects: ${GITHUB}`,
].join("\n");

export interface PromptProject {
  slug: string;
  title: string;
  kind: "card" | "integration" | "theme";
  withCard?: boolean;
  homeassistant: string;
  cardTypes?: string[];
  manual?: string;
  wip?: boolean;
}

const KIND_LABEL = { card: "a set of Home Assistant dashboard cards", integration: "a Home Assistant integration", theme: "a Home Assistant theme" } as const;
const CATEGORY = { card: "Dashboard", integration: "Integration", theme: "Theme" } as const;

/** The prompt of a project page. `related`: titles of the projects it works with. */
export function projectPrompt(p: PromptProject, related: string[] = []): string {
  const repo = `${GITHUB}/${p.slug}`;
  const types = (p.cardTypes ?? []).map((t) => `custom:${t}`);
  const steps: string[] = [
    BACKUP,
    `Check my Home Assistant version (Settings > About): it needs ${p.homeassistant} or newer. Stop and tell me if mine is older.`,
    `Install it from the Marketplace: Settings > Marketplace > Add from link, paste ${repo} (category ${CATEGORY[p.kind]}), download it, then ${
      p.kind === "integration" ? "restart Home Assistant" : "reload the browser"
    }.`,
  ];

  if (p.kind === "integration") {
    steps.push(
      `Add it from Settings > Devices & services > Add integration > ${p.title}. Walk me through each setup option of the documentation and ask me for my own values.`,
      "Never ask me to paste passwords, tokens or API keys into this chat: tell me where to type them in Home Assistant.",
    );
  }
  if (p.kind === "theme") {
    steps.push(
      "Help me pick it in my profile (Profile > Theme), for my own user only: do not change the default theme or other users' themes unless I ask.",
      "If the theme does not show up, check the documentation for a setup step (for example in configuration.yaml): show me the exact lines and let me make the change myself.",
    );
  }
  if (types.length) {
    steps.push(
      `Ask me which devices or entities it should show and their entity ids. Card types: ${types.join(", ")}.`,
      "Never modify or overwrite my existing dashboards: create a new dashboard, or give me the cards to paste into a dashboard I choose.",
      "Give me the YAML ready to paste, with only options from the documentation, and tell me what each one does.",
    );
  } else if (p.kind === "card") {
    steps.push(
      "Follow the setup of the documentation on a new dashboard or a copy of one: never modify or overwrite my existing dashboards.",
      "Give me the YAML ready to paste, with only options from the documentation, and tell me what each one does.",
    );
  }
  steps.push("If something goes wrong, help me read the logs (Settings > System > Logs) before changing anything else.");

  const lines = [
    `Help me install and set up "${p.title}", ${KIND_LABEL[p.kind]}${p.kind === "integration" && p.withCard ? " with its own cards" : ""} by juju35.`,
    "",
    `Project page: ${SITE}projects/${p.slug}/`,
    `Documentation: ${repo}#readme`,
    ...(p.manual ? [`User manual: ${SITE}projects/${p.slug}/manual/`] : []),
    "",
    "Read the documentation first and follow it rather than guessing. Then:",
    ...steps.map((s, i) => `${i + 1}. ${s}`),
  ];
  if (p.wip) lines.push("", "This project is still being built (beta): tell me what the documentation says is missing.");
  if (related.length) lines.push("", `It also works with ${related.join(", ")} (juju35): suggest them only if they fit my setup.`);
  return lines.join("\n");
}
