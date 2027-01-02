# Creating a new ha-* project

The reference for starting a new `ha-*` repository (card, integration, integration with a panel, theme or dashboard
plugin) so that it looks, builds, tests and ships like every other project of this site. It gathers the conventions
decided over the life of the projects; when a rule here and an existing repo disagree, the rule wins and the repo is
fixed.

Good models to copy from, by type:

| Type | Model repo | Why |
|---|---|---|
| Card (several card types) | `ha-room-card` | ES modules per card, i18n split, rulesets, reference CLAUDE.md |
| Card with illustrated header | `ha-flight-board-card`, `ha-train-board-card` | the header charter (90 px scene, ground bar, night mode) |
| Standalone integration + card | `ha-parcel` | `custom_components/` + frontend built from `src/`, pytest, card tests |
| Integration + sidebar panel | `ha-smart-comfort`, `ha-ent-one` | panel tabs, sidebar badge, user manual on GitHub Pages |
| Theme | `ha-neutral` | the charter palette as a Home Assistant theme |
| Dashboard plugin | `ha-dashboard-header` | header banners of dashboards and panels |

Contents: [1. Before writing code](#1-before-writing-code) · [2. Creating the repository](#2-creating-the-repository) ·
[3. Layout of a repo](#3-layout-of-a-repo) · [4. Graphic charter](#4-graphic-charter) ·
[5. Cards](#5-cards) · [6. Illustrated headers](#6-illustrated-headers) · [7. Integrations](#7-integrations) ·
[8. Panels](#8-panels) · [9. Themes and dashboard plugins](#9-themes-and-dashboard-plugins) ·
[10. Translations](#10-translations) · [11. Screenshots and animations](#11-screenshots-and-animations) ·
[12. Tests](#12-tests) · [13. Lint and CI](#13-lint-and-ci) · [14. Versions and releases](#14-versions-and-releases) ·
[15. README](#15-readme) · [16. CLAUDE.md](#16-claudemd) · [17. User manual](#17-user-manual) ·
[18. Adding it to this site](#18-adding-it-to-this-site) · [19. Issues and contributions](#19-issues-and-contributions) ·
[20. Roadmap, rename, archive, Marketplace catalogue](#20-roadmap-rename-archive-marketplace-catalogue) ·
[21. Changes across all the repos](#21-changes-across-all-the-repos) · [22. Templates](#22-templates) · [23. Checklist](#23-checklist)

---

## 1. Before writing code

- **Design first.** A new card, a new panel or a visual rework starts with 2–3 rendering proposals (mockups) to choose
  from; nothing is implemented before a variant is picked. Mixed choices (« A + the list of C ») are common: note them in
  the PR description.
- **Check the roadmap** (`src/data/roadmap.yaml` of this repo): if the idea is listed, the PR that adds the project to
  `projects.yaml` removes it there.
- **Pick the right home.** Each device or need lives in **one** repo: before creating one, check an existing card does
  not already cover it (e.g. a booster pump belongs to `ha-water-pump-card`, not `ha-power-device-card`). Prefer
  widening an existing multi-brand card over a new single-brand one.
- **Name** — `ha-<thing>-card` for a card repo, `ha-<thing>` for an integration, `ha-<thing>-panel` for a panel-only
  project (not `-hub`, unless it is an integration that groups modules, like System Hub). Generic, multi-brand names
  (`ha-vacuum-card`, `ha-nas-card`, `ha-internet-box-card`), not one vendor, when more brands can follow.
- **Card type names**: `custom:X-card` is the full card, `custom:X-mini-card` its compact version; other cards keep
  their own name. A published type is **never renamed** (it would break users' dashboards), even on a name clash.
- **Independence**: every `ha-*` repo stands alone. No shared package, no cross-repo import, no central reusable CI
  workflow — duplicating a helper is fine.

## 2. Creating the repository

The owner creates the repository; the v1 is then pushed on a branch and opened as a PR.

1. `gh repo create juju35/<repo> --public --description "…"`, then set the **description**, **topics** and
   **homepage** as described in [Description and topics](#description-and-topics), and the merge options:
   **squash only**, commit message = **PR title + description**, delete branch on merge.
2. **Rulesets** — copy the three of `ha-room-card` (main protected with required checks, `v*` tags reserved to the
   release workflow, no force push). `ha-room-card` is the model, not older repos with a classic branch protection.
3. **Secrets** `APP_ID` / `APP_PRIVATE_KEY` of the `juju35-screenshots` GitHub App (the bot that commits screenshots
   on PR branches).
4. **Dependabot security updates** — turn on the alerts, then the security updates (commands below). They are repository
   settings: `dependabot.yml` (§13) only schedules the version updates and does not enable them.
5. An initial commit on `main` holding the **`LICENSE`** (MIT, holder `juju35`) — not an empty one: the HACS validation
   reads the licence of the default branch, so with an empty `main` it fails on the v1 PR until the merge. Then the v1
   on a branch (`feat/v1`) and a PR.

### Description and topics

The GitHub « About » box is what people see in search results and on the Marketplace list: it says what the user gets,
in one sentence.

- **Description** — English, one sentence, ≤ ~150 characters, **no trailing period**, **no city**, no emoji, no version.
  It starts with what the project *is* for Home Assistant, then what it does, then a colon list of the main
  things it covers. Same idea as the pitch under the README logo and the `package.json` `description` (cards):
  - card: `Compact Lovelace cards for Home Assistant, room by room: sensors, lights, plugs and an overview of every room`
  - integration: `Home Assistant integration for Parcel: track and add deliveries, with a bundled Lovelace card`
  - multi-brand card: `Lovelace card for robot vacuums in Home Assistant: Roborock, Xiaomi, Dreame, Ecovacs, …`
  - panel / integration with a panel: say « with a sidebar panel » (and « and Lovelace cards » when it ships some);
  - theme: `Home Assistant theme …`; dashboard plugin: `Illustrated header banners for Home Assistant dashboards …`.
  When the project grows (new devices, a panel), update the description with it.
- **Topics** — lower case, hyphenated, **at most 20** (GitHub's limit), most important first:
  1. platform: `home-assistant`, `homeassistant`, `hacs` (still the topic people search for), `smart-home`;
  2. type: cards → `lovelace`, `lovelace-card`, `custom-card`, `homeassistant-frontend`, `dashboard`;
     integrations → `hacs-integration`, `home-assistant-custom`, `custom-integration` (+ `lovelace-card` when it ships a
     card, `sidebar-panel` for a panel); themes → `home-assistant-theme`, `theme`;
  3. every **supported brand / integration** (`roborock`, `dreame`, `proxmox`, `zigbee`, `matter`…);
  4. the **device kinds and use cases** (`robot-vacuum`, `smart-plug`, `package-tracking`, `door-sensor`…);
  5. France-only projects: `france` (+ the French term people search for when there is one, e.g. `edf-tempo`).
  No personal names, no `juju35`, no topic for an integration the project does not support. Keep them in step with
  `keywords` of the project's `projects.yaml` entry on this site (which also carries the French search terms).
- **Website (homepage)** — always the project's page on this site:
  `https://juju35.github.io/homeassistant-projects/projects/<repo>/` (a manual, if any, is linked from the README, not
  here). On a rename, update it to the new slug.

```sh
gh repo edit juju35/<repo> \
  --description "Lovelace card for … in Home Assistant: …" \
  --homepage "https://juju35.github.io/homeassistant-projects/projects/<repo>/" \
  --add-topic home-assistant,homeassistant,hacs,smart-home,lovelace,lovelace-card,custom-card,<brand>,<device> \
  --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false --delete-branch-on-merge \
  --enable-discussions=false
gh api -X PATCH repos/juju35/<repo> -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY
gh api -X PUT repos/juju35/<repo>/vulnerability-alerts       # Dependabot alerts, required by the next one
gh api -X PUT repos/juju35/<repo>/automated-security-fixes   # Dependabot security updates
gh api repos/juju35/<repo>/automated-security-fixes          # check: "enabled": true
```

Commits on these repos are made with the **juju35** identity (`juju35 <julienstephan29@gmail.com>`), never an
assistant identity; never force-push.

## 3. Layout of a repo

```text
.github/
  ISSUE_TEMPLATE/{bug_report,feature_request}.md
  ISSUE_TEMPLATE/config.yml           # contact link: questions and ideas → the site's Discussions (§19)
  actions/build-frontend/action.yml   # integrations: npm ci + scripts/build-frontend.mjs
  scripts/{jscpd-annotate.mjs,release-notes.sh}
  workflows/{validate,lint,hacs,release,release-notes,screenshots,cleanup-branches,stale}.yml
  workflows/pages.yml                 # only with a user manual
  dependabot.yml                      # github-actions, npm (cards) + pre-commit, monthly, grouped
custom_components/<domain>/          # integrations only
  __init__.py config_flow.py const.py coordinator.py entity.py diagnostics.py …
  manifest.json services.yaml icons.json translations/*.json
  brand/{icon,icon@2x,logo,logo@2x}.png
  frontend/                           # assembled card / panel JS (not committed when built from src/)
src/<stem>/                           # ES modules of each card / panel, entry index.js
src/<stem>/i18n/<lang>.js             # one file per language
images/                               # own icon (icon.svg, required for cards and themes), brand logos, wip.svg while in beta
screenshots/                          # generated only, never hand-edited
scripts/
  build.mjs | build-frontend.mjs bundle.mjs i18n-split.mjs split-frontend.mjs
  minify.mjs                          # minifies the released JS (esbuild), same file in every repo
  screenshots/*.mjs | screenshots.py  check_screenshots.py
test/*.test.mjs                       # card tests (node --test) — cards and integrations with a card
tests/                                # pytest (integrations)
docs/                                 # user manual (Astro), only for complex integrations
CHANGELOG.md CLAUDE.md README.md LICENSE SECURITY.md hacs.json package.json package-lock.json
.pre-commit-config.yaml commitlint.config.js biome.json .jscpd.json ruff.toml pyproject.toml
.vulture_whitelist.py requirements_test.txt .gitignore
```

- `LICENSE`: MIT, holder **`juju35`**.
- `dist/` is **never committed**: the bundle is built in CI and attached to the release.
- Frontend source is split into **ES modules by role** (constants, language, config, helpers, card, mini card, editor,
  header/illustration, styles, register), reassembled by `scripts/bundle.mjs` (esbuild-style concatenation in the order of
  `index.js`, import lines removed, `export` dropped) into **one classic script**. Modules share one scope
  once assembled: top-level names unique, every new module listed in its `index.js`, no number in file names.
- **What is released is minified** by `scripts/minify.mjs` (esbuild), last, after the translations are split: a card's
  `npm run build` ends with it (so the screenshots show the minified card), an integration's `release.yml` runs it on
  `custom_components/<domain>` before the `.gz` files and the zip. Sources and unit tests keep the readable code, and a
  test that reads `dist/` never looks for a local name or for formatting. Third-party files (`vendor/`, `leaflet/`,
  `maplibre/`, `*.min.js`) are left alone.

**The project's icon is required, from the first release**, at this exact path:

- **card, dashboard plugin, theme**: `images/icon.svg`, the round pastille (a 256 × 256 circle in the accent at 16 %
  opacity, the glyph in the accent), with the `icon` and `accent` of `projects.yaml`. Copy the file of another card and
  change the glyph's path and the colour. A README logo of another style doesn't replace it.
- **integration**: `custom_components/<domain>/brand/icon.png` (§7).

System Hub's Updates tab reads `images/icon.svg` from the repo **at the tag of each release**: a card without it shows
a generic icon, and an icon added later only appears with the next release.

## 4. Graphic charter

All cards, panels, this site and the themes share one look. The site, `ha-neutral` and `ha-liquid-glass` are the
visual references.

### Look & feel

- **Calm tiles** (variant « B », model `room-overview-card`): neutral tile background, **10 px radius**, round tinted icon
  pastille, name in bold, a coloured state line, and a **status badge on every tile** (an alert is red without tinting
  the background).
- **State colours**: green OK / presence · amber active / heat · blue open / flow · cyan cold · violet media · red alert ·
  grey idle.
- **No filled button** anywhere — including buttons over a video or an illustration (frosted glass, icon in the accent
  colour when active). At rest: transparent face + 1 px outline (`color-mix(in srgb, var(--primary-text-color) 18%,
  transparent)`); on hover: an accent tint ≤ 8 %. A charter test checks it (§12).
- **Header icon**: a **40 px round tinted pastille** for generic MDI icons; a brand logo goes in a 40 px container. The
  MDI icon colour always reflects the status; the brand logo stays as a badge on the icon (never removed). The icon is
  **always shown** — no `show_icon` / `show_logo` option (refused on every card; point to card-mod instead). The icon and
  accent of a card are those of its `projects.yaml` entry on this site.
- **Status pill** on the right of the header, aligned with the title line even when the subtitle wraps on two lines.
- Use the right **MDI icons** (`mdi:zigbee` exists; Matter has a custom icon from its official logo). Check a name exists
  in `@mdi/js` before using it.
- **Light and dark** themes everywhere; night mode = the HA theme is dark (not the sun).
- Always check rendering in **Safari / WebKit** (a `subgrid` at `:hover` bug has bitten before).

### Measures and display conventions

- CPU / RAM / network: whole percentages; sizes in base 1024 with KiB/MiB/GiB (2/1/0 decimals); rates in base 1000 as
  `kB/s` / `MB/s` (1 decimal below 100); labels « RAM », « Download / Upload » (fr « Réception / Envoi »); download green,
  upload blue; 24 h curves behind the rings on a 0–100 scale, 12 % / 50 % opacity.
- Popups (confirm, add, edit…) open **at the top of the card**, never centred on screen — except full-screen QR codes,
  which stay centred. A popup closes (doing nothing) when the card leaves the page.
- Foldable sections fold like `ha-carburants-france`: chevron right when folded, down when unfolded, fold back on a
  click elsewhere; they come back folded when the card is shown again.

## 5. Cards

- **Mini cards** (and compact overviews): a **detail button top right** toggles to the full card; a click elsewhere goes
  back. The header icon keeps the same size folded and unfolded. Folded, the card ends on the header's ground bar — no
  white strip under it.
- **Visual editor** for every card. A mini card's editor also offers the full-card options its expanded view uses
  (README: « both »). Lists and objects (`entities`, `favorites`, `types`…) stay out of the editor, marked
  **« YAML only »** in the README.
- **Card picker**: register with `preview: true` and define the elements through `pickerDefine()` (light previews:
  drawn only when they scroll into view inside `hui-card-picker`). `getStubConfig()` must return something that renders.
- **Performance**: defer history loads and animations until the card is visible; redraw only what changed (no scroll
  jump or flicker on state updates).
- **Auto-discovery** first (areas, device classes, the integration's entities), explicit `entities` as an override;
  hidden entities and config/diagnostic entities skipped.
- **`animations`** (default `true`) on every card that moves, mini and overview included, in YAML and in the visual editor:
  `false` stops **everything that moves in the card** — animations (CSS, SVG, scripted), transitions, scrolling texts, smooth
  scrolls —, not only the header, and keeps the states, the progress and the buttons. It does what `prefers-reduced-motion`
  does, for one card; that system setting always wins, `animations: true` never overrides it. A card that shows other ones
  (overview, unfolded card, house) hands them the option. Never another name (`reduce_motion`…). Model: `ha-media-card`.
- Custom images (`image:` option) are shown **in the card body only**, never in the illustrated header.

### Redraws and scroll position

Home Assistant sends a new `hass` several times a second. A card redrawn each time, or emptied for an instant, makes the
whole dashboard jump back up, worst in Safari: Chromium's scroll anchoring often hides it.

- **Keep the same `<ha-card>`** from one draw to the next: write it once, then change its class and its content (or patch
  the DOM in place), never `shadowRoot.innerHTML = "<style>…<ha-card>…"` again. `<ha-card>` renders its slot a moment
  after it is created: a layout read before that (`getBoundingClientRect`, `offsetHeight`… when the status pill is
  placed) finds an empty card and a shorter page, and the browser moves the scroll position. Models: `_fill()` of
  `ha-heating-cost-card`, `_render()` of the cards of `ha-proxmox`.

  ```js
  _fill(className, html) {
    const content = `${className}\n${html}`;
    if (content === this._content) return false; // the same again: nothing to write, nor to bind
    this._content = content;
    const card = this.shadowRoot.querySelector("ha-card");
    if (!card) {
      this.shadowRoot.innerHTML = `<style>${STYLES}</style><ha-card class="${className}">${html}</ha-card>`;
      return true;
    }
    card.className = className;
    card.innerHTML = html;
    return true;
  }
  ```

  Listeners go on the content, written again at each draw, or once on the shadow root: added to `<ha-card>` at each
  draw, they would pile up.
- **Compare what is shown, not what is computed**: the parts that decide of a redraw hold the values as drawn (rounded,
  or the text itself). What follows the clock changes at every update otherwise: a share of a period, a projection, the
  end of a run under way, an elapsed time in milliseconds.
- **Never write the same content twice**: a sensor's last decimals change all the time without changing what the card
  shows, and writing the card again costs a layout (3 to 5 ms an update, against less than 1 ms when it is skipped). As a
  safety net under the comparison above, `_fill()` compares the class and the HTML with the last ones and returns `false`
  when they are the same; the caller then binds nothing and does not place the status pill again. Models: `ha-frost-card`,
  and `ha-sleep-card` for the cards built on `scene-card.js`. What goes with it:
  - `setConfig()` sets `this._content = null`, and so does **anything that changes the DOM outside `_fill()`** (a timer's
    text, a popup's body, the end of a drag): the next draw must write;
  - what is added after the card is written (`insertAdjacentHTML`, `textContent`) goes into the HTML given to `_fill()`;
  - a listener reads the **live** model (`this._items`) when it is called, not the one of the draw that bound it: the
    content can stay while the model moves on;
  - the HTML holds nothing that changes by itself: SVG coordinates rounded (`toFixed(1)`), no `Date.now()`, ids made once
    per card.
- **Time that goes by** (« 5 min ago », a countdown) is redrawn at the pace of its display, every minute or every second,
  by a timer cleared when the card leaves the page.
- **Focus** given back after a redraw uses `focus({ preventScroll: true })`.

## 6. Illustrated headers

Every card has an illustrated header (style « flight / train board »):

- **90 px high**, full card and mini alike; a **ground bar** at the bottom, same thickness on every card, colour and look
  adapted to the card's theme; for wide scenes (train track) the scene spans the whole width.
- The scene **reuses the card's existing device drawings** (no new device art) and keeps the device-model choice the
  card already offers (vacuum, mower…). The background matches the card's subject.
- The illustration **follows the status**: light on, humidity, door open, appliance running…
- **Day / night** from the HA theme only (dark = night, even in daytime; light = day); `illustration_theme: day|night`
  forces it.
- Status pill everywhere (full and mini, flight/train included); the fold button of minis in the same top-right spot.
- When no illustration exists yet: icon pastille + project accent instead.

### Level of detail

The header is what people see first: a flat, sketchy scene is sent back. For **every card header and every tab of a
panel**, from the first rendering proposal on:

- **One large subject**, readable at real size (520 × 90 px): it takes most of the scene's height, with two to four
  things around it, not ten small ones. A text drawn in the scene is ≥ 8 px high when it must be read; smaller only as
  a detail (the pins of a board, the days of a calendar).
- **Real materials**, never a single flat fill: roof tiles row by row, stones and quoins, planks with their grain,
  shutters, glazing bars, pleated curtains, tufted cushions, ribs and rivets on metal; a gradient for the volume, a
  light edge above, a contact shadow below.
- **A complete setting**: sky, distance, middle ground and foreground outside (hills, woods, a village, the sea);
  wall, wainscot, furniture and a patterned floor inside. The **ground bar** has its own texture (parquet, tiles, grass
  with flowers, water, stone).
- **Trees, clouds and plants are drawn**: a trunk with branches and leaves in several greens, clouds with a grey
  underside; no round lollipop.
- **Live data in the scene** when the card has it (the distance above the person, the load of each node, the day of the
  deadline), limited to what the integration really provides. A hidden value stays hidden in the scene too.
- **Calm behind the title and the subtitle**: the background goes on over the whole width, but nothing detailed passes
  under the text.
- **Night** is a second lighting, not a grey veil: dark sky or wall, objects still readable, lit windows and lamps.
  **No round halo** around a lamp, a window, the sun or the moon.
- Scenes differ from one card, or one tab, to the next: another place, another colour, another ground.
- Weight: repeat a tile or a stone with a pattern or a short loop rather than hundreds of paths, and draw the scene
  once per state (cached); check that the card stays quick to open.

### People, animals and robots

- **Shoulders**: the neck runs down into sloping shoulders; the arm leaves from the ball of the shoulder, behind or
  within the garment's outline. Never a sleeve laid flat on the chest.
- **Arms** taper from the shoulder to the wrist and **bend at a rounded elbow**; the hand has the right size, with its
  thumb on the right side, and really holds what it holds.
- **Legs** start at the hip, with a rounded knee and a calf; the feet point where the person goes. Walking, an arm swings
  with the opposite leg.
- **Animals** have a haunch and a shoulder drawn on the body, legs that taper, and their own feet (hooves, trotters,
  paws). **Robots** have joints too: shoulder, elbow, knee, foot.
- A baby has a baby's proportions: large head, round belly, plump limbs with their creases.
- Check every figure **enlarged 6 to 10 times**, by day and by night, before showing it.

## 7. Integrations

- Python ≥ 3.12 target (`ruff` `target-version = "py312"`, line length 120), `config_flow`, a coordinator, `diagnostics.py`
  (redact secrets), `repairs` when something needs the user, `services.yaml` + `icons.json`.
- `manifest.json`: `codeowners: ["@juju35"]`, `documentation` / `issue_tracker` on the repo, `integration_type`,
  `iot_class`, **`categories`** (Marketplace category, mandatory), `version`. Take the category **from Home Assistant's
  list** (https://contributors.home-assistant.io/core/integrations/categories/, e.g. `diy_makers`,
  `computers_network.printers`, `energy.solar_batteries`): an invented one (`3d_printing`) passes hassfest but fails the
  HACS validation.
- `const.py`: `VERSION: Final = "X.Y.Z"` kept equal to the manifest.
- **Minimum Home Assistant** in `hacs.json` (`homeassistant`), tested in CI (§13). Recent HA needs Python 3.14.
- Brand icon `brand/icon.png` (+ `@2x`, `logo`): the common style — **rounded tile with a family gradient, white glyph,
  round accent badge**; the sidebar MDI icon uses the same pictogram. The icon is also shown at the top of the README.
- When MDI has no fitting pictogram (a brand logo), the integration registers its own **iconset**
  (`<domain>:logo`, a small frontend module loaded with `add_extra_js_url`) used by the sidebar item, the panel and the
  cards — e.g. `family_link:logo`. Real logos are used where they exist (Proxmox, Renault).
- A card shipped by an integration lives in `src/`, is assembled into `custom_components/<domain>/frontend/` and served
  with `StaticPathConfig` + `add_extra_js_url` (versioned `?v=<version>`), so no separate resource is needed.
- Admin-only actions and websocket endpoints when they change configuration or expose personal data (« Access, data and
  limits » below); throttle actions that hit a cloud API.
- **No deprecated registry calls**: iterate the devices of an integration with `dr.async_entries_for_config_entry()` per
  config entry (or `async_entries_for_device`), never `device_registry.devices.values()` / `.items()`; link a
  sub-device with `via_device_id`, not `via_device`. The test harness turns these warnings into failures on recent HA
  while the minimum-HA job still passes, so run the latest-HA job before pushing.
- **What must survive a restart is stored** (`Store`): open jobs, what an automation still has to undo (a plug to turn
  off, a fan it turned on and until when), the last notification sent. In-memory state is lost at every restart.
- **Long-running counters** (hours of use, energy integrated from a power sensor) cap each interval between two
  evaluations (~2 × the update interval): a gap while Home Assistant was stopped is not counted.
- **State from a status entity first**: a warning or error sensor (Bambu Lab HMS, a binary `error`) is an **alert**, it
  never overrides a status that still says the machine works — otherwise a warning ends the job. A device that goes
  `unavailable` for a short while (Wi-Fi, reload) keeps its job (grace period), it is not « cancelled ».
- **A device class says what the thing is in the home, not how its state reads.** `opening`, `door`, `window`, `motion`,
  `smoke`, `moisture`, `safety`… are for what is really watched at home: panels, alarms and cards find their sensors by
  class, and an open shop with `opening` (Shop Hours 1.0.0) was a door « to close » that kept the alarm from being ready.
  For the words alone (a shop, a beach, a service open or closed), no device class: a `translation_key` with its `state`
  translations (`on` / `off`) in every language, and a test that `device_class` is not among the attributes.
- Never rescale a value by guessing (`progress <= 1 → × 100`): read the integration's unit.
- Credentials asked by a config flow can also come from `secrets.yaml` (`!secret`), so a reinstall does not ask again.
- Projects that inspired a feature are not named in commits, the CHANGELOG or release notes.
- When the project replaces other integrations, take over their settings silently — never offer to uninstall them, and
  do not name them in commits or the CHANGELOG.
- Features that cost resources (hooks, scans) are **optional modules / toggles**, on by default only when they cost
  nothing measurable.

### Access, data and limits

A Home Assistant user who is not an administrator can call any action, websocket command or view the code leaves open:
hiding a button is not a check.

- **The same rule on every door**: when the websocket command needs an administrator, so does the action that does the
  same thing, and the entity (`button`, `switch`, `number`, `select`, `time`) when it opens the same right.
- **Administrators only**: change, read or export the configuration, parental controls, someone's location. Use
  `@websocket_api.require_admin` for the commands and an `access.py` for the actions (`require_admin(hass, call.context)`,
  model: `ha-family-link`). A call **without a user** (`context.user_id is None`) is an automation: always allowed.
- **Rights per entity**: an action or command that acts on entities checks `check_entity(entity_id, POLICY_CONTROL)` for
  each; one that returns states, an inventory or a map checks `POLICY_READ`, and leaves out what the user may not read.
- **Personal data** (health, scans, children, messages): kept to its owner and the administrators, or a setting that says
  who sees it. An HTTP view checks the user, not only that they are signed in. The entities stay visible to every user:
  say so in the README, and put nothing in their attributes that should not be.
- The card and the panel **hide what the user cannot do** (`hass.user.is_admin`), instead of showing an error on click.
- **Diagnostics** end up in public issues: no token, address, person, phone, calendar or free text; number the names
  rather than drop them when the links between them help.
- **Everything read from outside has a limit**, checked while reading (`iter_chunked`), not once received: answers,
  uploads, and the unpacked size of a zip.
- **Python requirements**: an exact version (`==`), the one the tests run on. When Home Assistant pins the same library
  itself (`onvif-zeep-async`, `pyicloud`), a range: two exact versions would fight at every start.
- **HTML**: every value from a state, a name or a server goes through the escape helper, URLs in `src` / `href` included;
  a CSS value from the options is validated before it reaches a `<style>`.

## 8. Panels

Sidebar panels of integrations (`async_register_built_in_panel`, `require_admin` when admin-only):

- **Layout** of the `ha-ent-one` panel: a **full-width illustrated header** as the top bar (title, status pill, round
  buttons), **text tabs under it**, active tab underlined, the tab in the URL, **Settings tab last**. Group tabs open
  their first sub-tab; inputs, sorting and searches reset on tab change.
- **One illustrated header per tab**: each tab has its own place, ground and colour, drawn to the level of detail of
  [§6](#level-of-detail); its title is the name of the tab, its icon and its pill are those of the tab. Settings
  included.
- **Header on phones** setting: normal (90 px, one object of the scene beside the title) or tall (118 px, the whole
  scene under the title); no object is cut in half.
- **Folding on scroll and on a compact screen** — see [Folding banners](#folding-banners-scroll-and-compact-screens).
- The panel **draws its own content** (it does not embed the Lovelace cards), optimised for speed and layout.
- **Contrast** « Scène vivante »: deeper soft shadow in light mode, raised cards with an edge in dark mode, tinted lines.
- **Page background transparent** (`:host` / `.page`), not `--primary-background-color`, so a theme's
  `ha-panel-background` (HA 2026.12+) shows behind; the sticky tab bar stays opaque.
- Optional « hide the top bar » setting (everyone / non-admins only — only « everyone » when the panel is
  `require_admin`), tabs never hidden.
- **Forms are never redrawn under the user**: a live update skips the redraw while a field has the focus **or** a form
  holds a changed, unsaved field (`value !== defaultValue`, `checked !== defaultChecked`, options' `defaultSelected`);
  after a save, redraw on purpose so the form is clean again.
- **Sidebar badge**: a count pill on the panel's sidebar item, modelled on HA's notifications counter (item found by
  `sidebar-panel-<path>`, native badge with start/end slots for folded/unfolded sidebar, module loaded on every page via
  `add_extra_js_url`, fallback for the old `<a>` sidebar), coloured by the worst state.
- Filters as pills limited to active items when there are many entries.
- The animations of the panel's illustrated header get their GIFs in the screenshot script and the README, like the cards.
- The panel's JS carries its own version constant (`<NAME>_PANEL_VERSION`), bumped with the rest (§14).

### Folding banners (scroll and compact screens)

Every illustrated top bar — panels of integrations (System Hub, Smart Comfort, ENT ONE, GitHub, Caméras, Proxmox,
alarm, calendar, to-do, House Rules…) and the dashboard banners of `ha-dashboard-header` — behaves the same way:

- **Unfolded** at the top of the page: the 90 px illustrated scene (title, status pill, round buttons), the text tabs
  under it (active underlined).
- **On scroll**, as soon as the page moves, the scene **folds into a compact sticky bar**: the icon, the title and the
  status pill on one line, the tabs turned into **round icon-only pills** (the active one tinted with the accent).
  Scrolling back to the top unfolds it again. The same behaviour on large and small screens.
- **Compact screens**: the top bar **icon stays visible on small screens (< 600 px)**. Dashboard banners also have a
  compact variant (tabs as pills, no scene): `ha-dashboard-header` switches to it by itself below a width with
  `mode: auto` + `compact_below: <px>`; a new banner or panel offers the same choice rather than squeezing the 90 px
  scene onto a phone.
- Where too many buttons would not fit on a small screen, show **one button for the active choice** that opens the
  others (e.g. the alarm modes).
- The compact bar keeps an **opaque background** (it covers the content) while the page background stays transparent;
  folding must not make the content jump nor redraw the tab.
- The tab stays in the URL; folding never changes the active tab, nor hides tabs (« hide the top bar » hides the scene
  only).
- Check both states (folded / unfolded), light and dark, in WebKit, at phone width.

## 9. Themes and dashboard plugins

- **Themes** (`kind: theme` on the site, Marketplace category *Theme*): light **and** dark variants, the charter's status
  palette, readable cards and panels — including popups and more-info dialogs (opaque surface over a blurred
  background) and light state colours (amber, yellow) on light backgrounds.
  - Primary colour **never red** (reads as an error).
  - Illustrated backgrounds (`ha-panel-background`, HA 2026.12+): realistic, detailed scenes, **no round halos**, light
    discs or glowing puddles, a rendering for light and for dark mode, proposed as mockups first.
  - Automatic switching (seasons, holidays, birthdays) through a **blueprint** shipped in the repo, not an integration.
  - Keep the theme file small (shared SVG pieces, no duplicated data) without simplifying the artwork.
- **Dashboard plugins** (no card type, e.g. `ha-dashboard-header`): Marketplace category *Dashboard*; scene ids in
  English (`bathroom`, `garden`, `updates`…) with French names as aliases; no ☰ sidebar button in the banner; banners
  also on **subviews** by default (breadcrumb as subtitle, `subviews: false` to keep the native bar), on built-in panels
  (`/energy`…) and add-on (ingress) pages through a per-path config (`dashboard_header.panels:`). A new scene reuses
  the device drawings of the cards and follows the header charter (§6) and the folding rules above.

## 10. Translations

- **English is the source.** Every user-facing string exists in all **22 languages**, kept in sync in the same PR:
  `en, fr, de, es, it, nl, pt` (European), `pl, sr` (Cyrillic), `sr-Latn, ro, da, sv, bg, ru, uk, hu, sk, cs, sl, lv, el`.
  No Irish, no Maltese.
- Cards: one file per language in `src/<stem>/i18n/<lang>.js` (`export default { … };`). **Only English is in the
  bundle**; `scripts/i18n-split.mjs` writes each other language to its own file, loaded on demand. Those outputs are
  generated — never hand-edited; CI fails when the split is stale.
- **A panel ships English only, every other language is a file of its own**, as for the cards (`scripts/split-frontend.mjs`
  in the release, tried by its `--check` in `validate.yml`). Home Assistant does not wait for a panel: it creates it as soon
  as its file has run and hands it its values, lost if the element is not defined yet. So split it with
  `waitDefine: false`: the panel is **defined at once**, drawn in English if its language is not in yet, then drawn again
  by its **`languageLoaded()`** method, which every panel has. `ha-smart-comfort` is the model. A file whose texts the
  panel also shows names it in `panels` (`ha-house-rules`); views loaded by the panel wait for `languageReady()`
  (`ha-homelab-panel`). Serve the whole `frontend/` folder, so that the language files are found next to the panel.
  Files always loaded as modules are split with `module: true`: they fetch their languages from their own address, not from
  the browser's list of loaded files, which stops at 250.
- Integrations: `custom_components/<domain>/translations/*.json`, all languages, with a test that every key exists in
  every file.
- Use real plural rules per language (`Intl.PluralRules`), never « light(s) » or a slash.
- The language follows Home Assistant's. Lists of languages on the site and in READMEs: **French first** on the site,
  the README lists them in prose.

## 11. Screenshots and animations

- **Generated only**: a script (Playwright + ffmpeg, mock `hass`) renders every capture; the **Screenshots** workflow runs
  on PRs touching the sources (+ manual run) in a **Debian 12** container and commits the refreshed files on the PR
  branch as the `juju35-screenshots[bot]` App — never on `main`, never by hand. The job skips the bot's own commits.
- **English** captures, **light + dark twins** (`X.png` / `X-dark.png`), **neutral mock data** — never real family
  names.
- **One GIF per distinct animation**, state or variant (each appliance, each lock type, door open…), each shown and
  explained in the README.
- **Reproducible**: the harness freezes CSS animations including `::before` / `::after` (via `getAnimations()` on the
  document and every shadow root), Chromium runs with `--disable-partial-raster`; comparison is **exact** (no
  tolerance, GIFs included).
- **No useless capture**: `scripts/check_screenshots.py` (pre-commit hook `screenshots-used`, also in CI) fails unless
  every file of `screenshots/` is shown in the README and the README shows only rendered captures. Tests on
  `screenshots/` flag **orphans only** — never a capture just listed and not rendered yet (the bot commits it after the
  first push).

## 12. Tests

- **Cards** — `node --test test/*.test.mjs` on the **built bundle** (`test/source.mjs` evaluates it), not on a source
  file. Typical files: `card.test.mjs` (render, config, states), `charter.test.mjs` (no filled button, outline at rest,
  hover tint ≤ 8 %, 13 px labels), editor, i18n (every key in every language, split up to date), screenshots (orphans),
  picker (`pickerDefine`, stub config), and the ones `ha-room-card` carries:
  - `css-syntax` — every style sheet of the bundle parses;
  - `layout-shift` (Chromium) — ten `hass` updates neither rebuild the nodes nor change the card height (no page jump);
  - `redraw` — with the clock moving on 160 ms at a time (`load({ now: () => now })`), a hundred updates of the same
    states draw nothing (in `cards.test.mjs`);
  - `scroll` (Chromium) — the page scrolled to its end stays there when the card is drawn again, full card and mini, with
    `overflow-anchor: none`. The `<ha-card>` stand-in of the harness must render its slot in a microtask, like the real
    one: rendered at once, it hides the bug. Model: `test/scroll.test.mjs` of `ha-heating-cost-card`;
  - `same content` (Chromium) — an update that moves every number by an invisible decimal (`1e-5`) leaves the same nodes in
    place, and a visible change still writes the card. Check that it fails without the comparison of `_fill()`. Model:
    `test/scroll.test.mjs` of `ha-frost-card`;
  - `i18n-race` — a card drawn in English while its language loads is redrawn once it is in, a failing language file
    is retried with a growing delay, the editor too;
  - `plurals` — plural forms of the languages that have several (Serbian 2–4, Polish, Russian…);
  - `pill` / `scene` — the status pill and the illustrated scene for each state;
  - `screenshots` — orphan captures.
- **Integrations** — `pytest` with `pytest-homeassistant-custom-component` (`asyncio_mode = "auto"`): init/unload, config
  flow, coordinator, entities, services, diagnostics, translations, the card layout, and the workflows themselves
  (e.g. version places in `release.yml`). A second job runs them on the **minimum HA** of `hacs.json`. Cover what must
  survive a restart (unload, set up again, the stored state is read back) and the edge cases of §7 (warning while
  working, short loss of connection, restart gap). Cover who may do what: each protected action, command and view is
  called by a user without rights (refused), an administrator and an automation (`Context()`).
- **Home Assistant's own constraints** — both test jobs install with the `package_constraints.txt` of the Core release
  they test (`pip install … -c`). `pytest-homeassistant-custom-component` pins `homeassistant` but not what it depends
  on: without the constraints pip takes the latest release of the rest, and every test fails before it starts (e.g.
  `habluetooth.util does not have the attribute 'recover_adapter'`). Locally too. Model: `validate.yml` of
  `ha-cinema-showtimes`.
  - Latest HA (Python 3.14): `pip install --dry-run --report` finds the version the test package resolves to, then
    `https://raw.githubusercontent.com/home-assistant/core/<version>/homeassistant/package_constraints.txt` is applied.
  - Minimum HA: the test package that pins the version of `hacs.json` (`0.13.269` for `2025.8.0`, Python 3.13), with the
    constraints of that version, and `"pycares<5"`.
- **Integrations with a panel** — also `node --test test/*.test.mjs` on the assembled panel, in its own **Panel tests**
  job of `validate.yml` (build the frontend first): every tab renders, no `undefined` / `NaN`, forms kept on update.
- Tests must not depend on the current date or time (freeze it).

## 13. Lint and CI

### Local (pre-commit)

`.pre-commit-config.yaml` with `default_install_hook_types: [pre-commit, commit-msg]`:

- `commitlint` (`alessandrojcm/commitlint-pre-commit-hook`, stage `commit-msg`, `@commitlint/config-conventional`,
  `commitlint.config.js`) — run `pre-commit install` once;
- `pre-commit-hooks`: trailing whitespace, end of file, YAML, JSON, merge conflicts, line endings;
- `ruff-check --fix` + `ruff-format` (integrations);
- `biome-check` for the JS (**no versioned `$schema`** in `biome.json`, formatter off);
- local hooks: `node --check` on every `.js`, `screenshots-used`.

Plus `npx jscpd .` (duplication, `.jscpd.json`: `minTokens 50`, `threshold 0`, i18n/tests/dist ignored) and, for
integrations, `vulture custom_components .vulture_whitelist.py --min-confidence 60` (the whitelist freezes existing code,
only new dead code fails).

### Workflows (each repo keeps its own; actions pinned by SHA)

| Workflow | Runs | Jobs |
|---|---|---|
| `validate.yml` | push/PR on main, weekly, `workflow_call` | **Version consistency**, Hassfest, Tests (latest HA), Tests (minimum HA), Card tests / Panel tests, Translation split |
| `lint.yml` | push/PR, `workflow_call` | pre-commit, Ruff and Biome with **annotations in the PR**, Duplication (jscpd), Dead code (vulture) — all blocking |
| `hacs.yml` | push/PR, weekly | HACS/Marketplace validation (`category: plugin` / `integration` / `theme`) |
| `screenshots.yml` | PR on sources + manual | `screenshots` renders without a token, `commit` commits the captures with the App token |
| `release.yml` | manual only (`workflow_dispatch`) | reuses lint/validate/hacs, `build` reads the version and builds, `release` tags and publishes |
| `release-notes.yml` | manual (tag) | rewrites a release's notes |
| `pages.yml` | docs changes + called by release | user manual on GitHub Pages |
| `cleanup-branches.yml` | PR closed + schedule | deletes merged branches |
| `stale.yml` | schedule | stale after 60 days, closed after 7 (`confirmed`, `pinned` exempt) |

**No write token where code runs**: a job that installs packages or runs the repo's code (build, tests, captures) is
`contents: read`, checks out with `persist-credentials: false` and hands its files over as an artifact. A second job, the
only one that can write, runs nothing from the repo: `release` (`contents: write`) publishes, `commit` creates the App
token (`permission-contents: write`) and pushes the captures. Model: `ha-weather-card`.

**First release of a card**: `dist/` is not committed, so before the first release HACS finds no card and fails, and
`release.yml`, which waits for `hacs.yml`, could never publish it. In a card repo, `hacs.yml` first counts the releases
and skips the validation, with a notice, while there is none. Model: `ha-budget-card`.

Jobs needing apt run in a Debian 12 container. `dependabot.yml`: github-actions, npm (cards) and
pre-commit, monthly, grouped.

## 14. Versions and releases

- **SemVer**: `fix` → patch, `feat` → minor, breaking → major. A first stable release is `1.0.0` (a long-lived beta
  may start at `0.1.0`).
- **Bump only when what users install changes** (shipped code, translations, assets). CI, workflows, tests, screenshots,
  README, lint, CLAUDE.md, docs: **no bump, no CHANGELOG entry, no version in the title**.
- A bump updates every place in **one commit** — the `Version consistency` job fails otherwise:
  - card repo: `CHANGELOG.md` + `package.json` + `package-lock.json` (`npm install`);
  - integration: `CHANGELOG.md` + `manifest.json` + `const.py` (`VERSION: Final`, where the repo has one);
  - integration shipping a card: + the card's JS version constant in `src/` (e.g. `PARCEL_CARD_VERSION`), checked by
    `Version consistency` and by « Read version » in `release.yml`;
  - integration with a panel: + the panel JS version constant (e.g. `SYSTEM_HUB_PANEL_VERSION`), checked by the
    « Read version » step of `release.yml` **only** — a mismatch passes the PR but makes the release fail silently (no
    tag). Add it to `Version consistency` in a new repo so the PR fails instead.
- `CHANGELOG.md`: `## X.Y.Z - YYYY-MM-DD`, then `### Features` | `### Fixes` | `### Performance` | `### Maintenance`
  (`### Breaking changes` when needed) — this site reads those headings for « What's new ».
- **A change that waits for the next version** (no release wanted now): its entry goes under `## Unreleased` at the top of
  the CHANGELOG, no bump and no version in the title. The next bump turns that heading into its own `## X.Y.Z - date`.
- **Commits / PR titles**: English, Conventional Commits, imperative, lower case, ≤ 72 chars; a bumping PR carries the
  version in parentheses: `fix: keep the popup at the top of the card (1.13.1) (#55)`.
- **No merge publishes a release**, a `feat` or a `fix` included: `release.yml` has no `push` trigger, and the owner starts
  it by hand (`gh workflow run release.yml -R juju35/<repo>`). It publishes the version of `main` when it has no tag yet
  (`build` has `if: github.ref == 'refs/heads/main'`, so that a run on another branch publishes nothing);
  what is still under `## Unreleased` needs its bump first. Notes gather the CHANGELOG sections since the previous tag
  (`release-notes.sh VERSION PREVIOUS`), under a call for support (Buy Me a Coffee, then a star on GitHub) that the script
  writes itself: never put it in the CHANGELOG. Model: `ha-house-card`. **Never create a tag by hand, nor start a release he did not ask for.**
- Card releases attach the bundle (`<repo>.js` + language files); integration releases a zip (`zip_release`).

## 15. README

English only, **always parseable by this site** (it renders its sections as the project documentation). Order:

1. `# <repo>`
2. Badge row inside `<!-- ha-marketplace:exclude-start -->` … `<!-- ha-marketplace:exclude-end -->`: Marketplace,
   HACS Validation, Validate, Lint, Release, License, Buy Me a Coffee.
3. The repo's **own logo**, centred under the badges: `<p align="center"><img src="…/images/icon.svg" width="120"></p>`
   (card pastille with the site's icon and accent; integration `brand/icon.png`). While in beta, `images/wip.svg` under it.
   Right under the logo, the **call for support**, centred and short: one line (a coffee or a star on GitHub), then the Buy Me a
   Coffee button (`default-yellow.png`, `height="36"`). The Marketplace hides the badge row, and the coffee link
   with it. Same words in every repo, copied from `ha-house-card`.
4. **Brand logos** row (`<p align="center">`, `images/*.png|svg`, each linking to the brand site), when relevant.
5. A short pitch + the « Open in Marketplace » my.home-assistant.io button.
6. A table of the card types (`custom:…`, what each shows) and a row of key captures.
7. `## Features` — one `###` per card / tab, what the user gets.
8. `## Supported integrations` (title verbatim) — for cards and integrations built **on top of** other integrations,
   with links; **not** for standalone integrations.
9. `## Prerequisites`
10. `## Installation` — `### Via the Marketplace (recommended)` (badge/button, « Settings → Marketplace → Add from link »,
    resource `/local/community/<repo>/<repo>.js` for cards) and `### Manual`. Say **Marketplace**, never HACS.
11. `## Configuration` — YAML examples, an **options reference** table per card (mini options marked « both », lists
    marked « YAML only »); integrations: entities, actions, events, repairs, diagnostics.
12. `## Screenshots` (with `### Animations`), every capture with its dark twin, bounded `width`/`height`.
13. `## How it works`, `## Development` (+ `### Releasing`), `## Translations`, `## License`, `## Support`
    (Buy Me a Coffee button).

**Start from the README of a reference repo of the same kind and diff its section list** before opening the PR
(`grep -n '^##' README.md` on both): `ha-smart-comfort` for an integration with a panel, `ha-room-card` for a card.
Details that were missed before:

- **Brand logos** row: every supported brand that has a logo (`images/<brand>.png`, the Home Assistant brands repo
  `home-assistant/brands` or the integration's own `brand/icon.png` when the repo has none), each inside
  `<a href="<brand site>">`, `height="48"`; the same logos at `width="16"` in the « Supported integrations » table.
- **Logo of another juju35 project**: the address of its icon in **its own repo**, on `main`, never a copy in `images/` (a copy
  keeps the old icon when the project changes it):
  `https://raw.githubusercontent.com/juju35/<repo>/main/custom_components/<domain>/brand/icon.png` for an integration,
  `…/<repo>/main/images/icon.svg` for a card. It goes wherever the README names the project (`ha-tapo`, `ha-hp`…); the
  brand's logo (Tapo, HP…) stays where the README means the brand.
- **Installation**: the whole section inside `<!-- ha-marketplace:exclude-start -->` … `-end -->`, worded as the
  reference: « Click the button below to add the repository directly », the button, « Then click **Install** and
  restart Home Assistant », « Or manually » with the 4 numbered steps, then `### Manual`.
- **How it works** of an integration ends with « To debug: » and the `logger:` YAML for `custom_components.<domain>`.
- **Development**: the commands in a `bash` block, a paragraph on the source layout and the Screenshots workflow; **Releasing**:
  the numbered steps naming **every** place of the version (manifest, `const.py`, the panel constant, CHANGELOG), then
  the Release workflow run by hand.
- **Translations**: the sentence « … follow the language of Home Assistant », a `| Language | Code |` table of the
  22 languages (French first), « Contributions for additional languages are welcome! ».
- **License**: `[MIT](https://github.com/juju35/<repo>/blob/main/LICENSE)` — **absolute links only** (`LICENSE`,
  `CHANGELOG.md`…): relative ones break on this site and in the Marketplace.
- **Support**: « If you find this project useful, you can support its development: » then the **image button**
  `<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>`
  — not the shields badge (that one is only in the badge row).

The site skips Installation, Screenshots, Development and Translations; anything else is shown on the project page.
`hacs.json`: `name`, `render_readme: true`, `filename`, `homeassistant` (minimum); `"country": ["FR"]` (or FR/BE/CH) for
France-only projects. The public description never mentions the author's city.

## 16. CLAUDE.md

Every repo has a `CLAUDE.md` (agent guide) at its root, adapted to its type — copy the model's and adjust:
commits (English, Conventional Commits, identity juju35, commitlint, co-authors), local checks before a PR, release and
bump (card / standalone integration / integration with a panel), README layout, `Supported integrations`, source layout,
translations, screenshots, cards UX & rendering, user manual (if any), conventions (YAML over UI, independence,
Marketplace wording, issues answered in the reporter's language). Integrations also keep an `AGENT.md` in
`custom_components/<domain>/`.

## 17. User manual

For an integration complex enough to need one (System Hub, Smart Comfort, Energy Hub, House Rules, Notify Hub,
Maintenance): a manual in `docs/`, built with **Astro** like this site and identical in layout to the other guides
(shared `docs/src/`; only `docs/guide.config.mjs` and `docs/content/*.md` change per repo), theme automatic / light /
dark, published by `pages.yml` at `https://juju35.github.io/<repo>/` on docs changes and at each release, linked at the
top of the README and in `manual:` of `projects.yaml`. Written for beginners, second person, short sentences, each page
opens with `> [!SUMMARY]`, each feature has a `> [!EXAMPLE]`. **Every PR changing what users see updates the manual in
the same PR.**

## 18. Adding it to this site

When the v1 is out (or as `wip: true` while in beta):

1. Add the entry to `src/data/projects.yaml` (fields in this repo's `README.md`): category, kind / `withCard`, `icon` +
   `accent` (from the brand icon or card pastille), tagline, summary, highlights (short English phrases, no trailing
   period), `homeassistant` from `hacs.json`, keywords (French and brand terms too), `worksWith` both ways, `cardTypes`,
   hero / screenshots / animations from its README (one `group` tab per card or variant), `manual` if any.
2. Check every capture answers 200 (`node scripts/check-captures.mjs`).
3. Remove its roadmap entry and run `node scripts/roadmap.mjs`.
4. Refresh the code statistics (`node scripts/code-stats.mjs`) and the presentation video poster (counts) in the same PR.
5. `npm test`, build, `feat: add <project> (#n)`.

## 19. Issues and contributions

- Answer issues in the **language of the reporter**; before implementing a feature request with a visual impact,
  propose variants.
- Add a contributor as **co-author** (GitHub noreply address) only when they supplied a patch, a PR or a translation —
  never for an idea or an issue. Same rule for the site's `contributors`.
- **Options that would have to exist on every card are refused** (hide the icon, hide the subtitle, hide unavailable
  entities…): answer with a card-mod example or a Home Assistant alternative (a template entity, disabling the entity),
  in the reporter's language.
- **Discussions are centralised** on `juju35/homeassistant-projects` (Q&A, Ideas, Show and tell, Announcements, and
  Comments for the site's Giscus threads): never enable Discussions on a ha-* repo. Each repo sends questions there with
  `.github/ISSUE_TEMPLATE/config.yml`, issues staying for bugs (and feature requests tied to the repo):

  ```yaml
  blank_issues_enabled: true
  contact_links:
    - name: Question or help with the setup
      url: https://github.com/juju35/homeassistant-projects/discussions/categories/q-a
      about: Ask in the discussions of the Home Assistant projects (bugs stay here, as issues).
    - name: Idea or new card / integration
      url: https://github.com/juju35/homeassistant-projects/discussions/categories/ideas
      about: Share it in the discussions; ideas kept go to the roadmap.
  ```
- A question opened as an issue on a ha-* repo: answer it, then point to the discussions (an issue can only become a
  discussion inside its own repository).
- An `alert`-level state (jammed lock, reading in alert) is always shown, even when the user hides the status.
- Discovery misses are fixed in the card even when the issue is closed as won't fix; explain the discovery rules in the
  answer.

## 20. Roadmap, rename, archive, Marketplace catalogue

- **Roadmap**: each project keeps its detailed ideas in its own `ROADMAP.md`; only the high-level themes go to this
  site's `src/data/roadmap.yaml` (→ the site's roadmap page and `ROADMAP.md`).
- **Rename** a repo (e.g. a single-brand card going multi-brand): GitHub redirects the old URL, but also update the
  homepage, the README badges and links, `package.json` / `manifest.json` URLs, the CHANGELOG entry, and on this site
  the slug in `projects.yaml` + `"old": "new"` in `renamed` (`astro.config.mjs`) + the code statistics. Published card
  types and the integration domain **do not change**.
- **Archive** a repo replaced by another: deprecation notice at the top of its README pointing to the replacement, a
  Repairs alert in a standalone integration, removal from the Marketplace, the replacement takes over its settings
  silently; on this site, delete its entry (and `worksWith` / `packs` references) and map it in `renamed`. Archived repos
  never appear on the site.
- **Marketplace catalogue**: once stable, the repo can be submitted to the default list (`hacs/default`): it needs a
  release, a passing HACS action, `hacs.json` complete (`country` for France-only projects) and, for integrations,
  `categories` in the manifest and a brand icon.

## 21. Changes across all the repos

A convention decided for every `ha-*` repo (a lint rule, a workflow, a README section…) is rolled out the same way:

- the **same branch name** in every repo (`ci/…`, `docs/…`, `test/…`), **one PR per repo**, merged when its CI is green;
- the plan, the list of repos and the progress are kept in **`juju35/ha-review`** (README, `progress.json`, patches,
  `scripts/run.sh`), so the campaign can be resumed after an interruption;
- repos that cannot be pushed from the session get a zip of patches with a `run.sh` that applies them, pushes the
  branch, opens the PR and merges it once green;
- each repo's `CLAUDE.md` is updated in the same PR, and **this guide too**, so new repos start with the convention;
- no bump unless what users install changes (§14).

The owner reviews feature PRs before they are merged, and starts the releases himself; maintenance roll-outs may be merged on green
CI when he asked for it.

## 22. Templates

Copy them from the model repo; they are given here so the values are known.

**`hacs.json`** — card / integration / theme:

```json
{ "name": "Room Cards", "render_readme": true, "content_in_root": false, "filename": "ha-room-card.js", "homeassistant": "2024.8.0" }
{ "name": "Parcel", "render_readme": true, "content_in_root": false, "zip_release": true, "filename": "parcel.zip", "homeassistant": "2024.12.0" }
{ "name": "Neutral", "render_readme": true, "homeassistant": "2024.8.0" }
```
Add `"country": ["FR"]` only for France-only projects (FR/BE/CH for the saint of the day).

**`manifest.json`** (integration):

```json
{
  "domain": "parcel", "name": "Parcel",
  "codeowners": ["@juju35"], "config_flow": true,
  "categories": ["productivity_information.shopping_groceries"],
  "dependencies": ["frontend", "http", "websocket_api"], "after_dependencies": ["lovelace"],
  "documentation": "https://github.com/juju35/ha-parcel", "issue_tracker": "https://github.com/juju35/ha-parcel/issues",
  "integration_type": "service", "iot_class": "cloud_polling", "requirements": [], "version": "1.0.0"
}
```

**`package.json`** (card): `"private": true`, `"type": "module"`, the description = the GitHub description, scripts
`build` (`node scripts/build.mjs && node scripts/minify.mjs`), `check` (build + `node --check dist/<repo>.js`), `test` (`node --test test/*.test.mjs`),
`screenshots` (build + every `scripts/screenshots/*.mjs`); dev dependencies only (`@mdi/js`, `playwright`, `acorn`,
`css-tree`, `esbuild`…), no runtime dependency.

**`commitlint.config.js`**:

```js
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [2, 'never', ['upper-case', 'pascal-case', 'start-case']],
    'header-max-length': [2, 'always', 72],
  },
};
```

**`.gitignore`**: `node_modules/`, `dist/`, `report/` (jscpd), `.DS_Store`, `__pycache__/`, `.pytest_cache/`, `*.pyc`,
`.venv/`, and the assembled frontend files of an integration (`custom_components/<domain>/frontend/<stem>.js`).

**`SECURITY.md`**: private vulnerability reporting (Security tab → *Report a vulnerability*), answer within a few days,
fix in a release with an advisory crediting the reporter, only the latest release supported, update through the
Marketplace.

**Issue templates**: `bug_report.md` (`[Bug] `, label `bug`: describe, reproduce, expected, screenshots, environment —
Home Assistant version, browser, **Marketplace** (not HACS) and card version, which card, devices brand and model) and
`feature_request.md` (`[Feature] `, label `enhancement`: problem, wanted solution, context).

**`CHANGELOG.md`**:

```md
# Changelog

## 1.1.0 - 2026-12-19

### Features
- **Bold lead-in for the user**: what changes for them, the option name in `code`, the issue (#12).

### Fixes
- What was wrong and what happens now (#13).
```

**Card registration** (end of the entry module):

```js
pickerDefine("x-card", XCard);
pickerDefine("x-mini-card", XMiniCard);
pickerDefine("x-card-editor", XCardEditor);
window.customCards = window.customCards || [];
window.customCards.push(
  { type: "x-card", name: "X", description: "…", preview: true, documentationURL: "https://github.com/juju35/ha-x-card" },
  { type: "x-mini-card", name: "X mini", description: "…", preview: true, documentationURL: "https://github.com/juju35/ha-x-card" },
);
console.info(`%c HA-X-CARD %c v${X_CARD_VERSION} `, "background:<accent>;color:#fff;font-weight:700", "");
```

**README skeleton**: see §15 — copy `ha-room-card`'s README (card) or `ha-parcel`'s (integration), keep the section
titles verbatim (this site and the Marketplace read them).

## 23. Checklist

- [ ] Design variant chosen; name and card types checked (no clash with an existing repo or type)
- [ ] Repo created: description and topics per §2, homepage on this site, squash only (title + description), rulesets, App
      secrets, Dependabot alerts and security updates on, `LICENSE` in the initial commit
- [ ] Layout of §3; MIT licence holder `juju35`; no `dist/` committed
- [ ] **Icon in the repo before the first release** (§3): `images/icon.svg` (card, plugin, theme) or `brand/icon.png` (integration)
- [ ] Charter: tiles 10 px, 40 px pastille, status pill, no filled button, 90 px illustrated header with ground bar,
      day/night from the theme, light + dark, checked in WebKit
- [ ] Headers: detailed scene for each state (and each tab of a panel), day and night, looked at in real size; people and
      animals checked enlarged (shoulders, elbows, knees, hands, feet)
- [ ] Redraws: the same `<ha-card>` kept, nothing written while the card shows the same (invisible decimals
      included), scroll position kept (§5, `redraw`, `scroll` and `same content` tests)
- [ ] Mini card + detail button, visual editor (« both » / « YAML only »), `pickerDefine()` previews
- [ ] `animations: false` stops everything that moves, in the mini, the overview and the unfolded card too
- [ ] Integration: manifest `categories` from HA's list, `VERSION` in `const.py`, brand icon in the common style, min HA
      and latest HA tested, no deprecated registry calls, restart-proof state,
      no device class of the home (`opening`, `motion`…) on what is not in the home (§7)
- [ ] Access: actions, commands, views and entities follow the same rights (§7), tested without rights; diagnostics
      without names; reads limited; requirements pinned
- [ ] Panel: illustrated top bar + tabs, Settings last, folds on scroll and on compact screens (icon pills), transparent background, sidebar badge
- [ ] 22 languages, English-only bundle + split files
- [ ] Screenshots generated by the bot, light/dark, mock data, one GIF per animation, `check_screenshots.py` green
- [ ] Unit tests (node and/or pytest), charter test, min-HA job
- [ ] pre-commit (commitlint, ruff, biome, node --check, screenshots-used), jscpd, vulture
- [ ] Workflows of §13 (no write token in the jobs that run code), Dependabot
- [ ] `ISSUE_TEMPLATE/config.yml` contact links to the site's Discussions (§19), Discussions left off on the repo
- [ ] CHANGELOG `## 1.0.0 - date`, versions consistent everywhere
- [ ] `SECURITY.md`, issue templates (Marketplace wording), `.gitignore`, `commitlint.config.js`, Dependabot
- [ ] README in the order of §15 and diffed against the reference repo: own logo, linked brand logos, logos of other juju35
      projects from their own repo, Marketplace install
      in exclude markers, debug YAML, translations table, absolute links, Buy Me a Coffee image button
- [ ] CLAUDE.md (and `AGENT.md` for integrations); user manual if needed
- [ ] Version constants of the card / panel JS in step with the manifest
- [ ] `ROADMAP.md` for the project's own ideas
- [ ] Entry on this site, roadmap entry removed, stats and video refreshed
