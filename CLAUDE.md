# Repository guide for agents

Showcase site of the `ha-*` Home Assistant projects (cards, integrations, themes), built with Astro and
published on GitHub Pages: https://juju35.github.io/homeassistant-projects/. See `README.md` for how the
build works; this file is about how to work on it.

## Commits
- Write every commit message in **English**, following **Conventional Commits**:
  `type(scope): subject` — types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `revert` (`feat` for new projects or sections, `docs` for text and
  capture updates of `projects.yaml`). Subject in imperative mood, lower case, no trailing period, ≤ 72 chars.
- Author identity must be **juju35** (`juju35 <julienstephan29@gmail.com>`), never an assistant identity.
- The site has **no version**: no bump, no CHANGELOG, no tag — the PR number is the only suffix
  (`feat: add Notify Hub, Maintenance and Z-Wave Card (#131)`).
- Keep history clean and linear: small, focused commits; `main` is squash-merged
  (PR **title + description**), merged branches are deleted by `cleanup-branches.yml`.

## Before opening a PR — run the checks locally
```sh
npm ci
npm test                               # unit tests (node --test test/*.test.mjs)
ALLOW_MISSING_SOURCES=1 npm run build  # full build; offline/agent sandbox: api.github.com is refused (403),
                                       # releases are skipped — never publish such a build
node scripts/check-links.mjs dist      # internal links and #anchors of the build
node scripts/visual.mjs dist           # WebKit renders to visual/ (BROWSER=chromium BROWSER_PATH=… locally)
node scripts/check-captures.mjs        # every capture of projects.yaml answers 200 (also weekly in CI)
```
On a PR, the **Rendering** workflow renders the home, catalog, contributions and roadmap pages, two project pages and the 404 in WebKit (light/dark,
desktop/phone) and attaches the captures as the `webkit-captures` artifact: look at them for Safari.
The build takes 10 to 20 min the first time (every capture is fetched and re-encoded to WebP), then under a minute: only what
changed in the repositories is fetched (`src/lib/trees.ts`, `build-cache.ts`; kept in `node_modules/.cache/hp-images`). Run it in the
background. Read a repository's file with `fetchText` / `fetchFile` (`src/lib/files.ts`), never with `fetch`: they get through GitHub's outages (503). It fails on a duplicate id or any **IPTV** mention in the pages (`src/lib/dist-check.mjs`).

Deployment is automatic (`deploy.yml`) on push to `main`, daily, and within ~15 min of any project release
(`watch-releases.yml`): nothing to trigger by hand.

## Where things live
- `src/pages/index.astro` — the **home page**: its one sentence, the search (it opens the catalog with `?q=`), then the presentation,
  `src/components/House.astro`: a house cut in half, one floor per theme with two real animated cards each (chosen in its
  `floors` list), the ground explaining cards / integrations / themes, the workshop (`MadeIn.astro`, « behind the projects ») and the doors to the catalog's categories. The rooms
  are drawn by `scripts/house.py` → `src/assets/house/*.svg` (edit the room's function and run it, never the SVG by hand).
  The green car is the owner's, drawn once in `scripts/car.py` for the garage, the profile's banner and the « car » category: change it there and run
  `house.py`, `scenes.py` and `banner.py`.
  The sun beside its roof (the moon at night) is the theme switch. Its first floor (`HouseFirst.astro`) shows House Card in a large tablet, then Starter: where to begin, in that order. The rocket beside the sun
  leads to Get started (`StarterLink.astro`), the airship's screen and the living room's TV to the video tour (`TourLink.astro`).
- **Visual hierarchy**, on every page: one thin bar at the top (`Base.astro`: name, menu in words, theme, GitHub, the yellow Buy me a coffee; a menu
  button under 1060 px), never a picture above the page's title. **Three text sizes**: 32 px for the page's title, 20 px for section titles
  and the line under the title, 15 px for the rest (smaller only for labels inside pictures and chips). **One filled button per screen**
  (blue on the home page, the Marketplace's cyan on a project's page), the other actions are underlined links, except beside the badge of a project's
  page, where User manual, GitHub and Share are white pills with their icon; yellow is for the support button only. The Add to Marketplace badge
  (`MarketplaceBadge.astro`) looks the same everywhere, cards included: never restyle it, nor turn it into a link. Check a
  new page by blurring its first screen (10 px): its title and its main action must still stand out.
- `scripts/banner.py` → `public/banner/{readme,phone}-{light,dark}.svg` — **the banner** of the README of `juju35/juju35`, which shows it
  from the site's address (the site itself no longer does): the home page's house, cut in half, beside the name. Change the script and run it, never the SVGs.
- `src/lib/garden.mjs` + `src/pages/garden/[name].svg.ts` → `garden/{wide,phone}-{light,dark}.svg` — **the garden** at the end of that README: a
  flower per week (merged pull requests), the stars added up, the counters. Redrawn at each deployment from `src/data/garden.json`, refreshed by
  `scripts/garden-data.mjs` (GraphQL; on failure the committed snapshot is used). Never rename these pictures: the README links them.
- `src/pages/catalog.astro` — **every project**, in a card cabinet at the side of the page (a list on phones): a drawer per category, plus
  « Most popular » (stars, then downloads, which grow with each release; open on arrival) and « Just added », both worked out at build time. One drawer is open at a
  time (`catalog/#energy` opens it), its projects show beside it (`ProjectCard.astro`); a search looks in every drawer. Old home page addresses
  (`/?q=`, `/?kind=`, `/#energy`) are sent there by the home page.
- `src/pages/get-started.astro` — **Get started**, House Card first, then the three ways to add the rest, on a lawn: Starter (`FirstPromo.astro`, for both: three points and the capture in a tablet, never the profile's banner), the packs
  (`Packs.astro`, cardboard boxes, also on the catalog, hidden while searching or filtering) and the AI assistant (`AskAI.astro`). The home page only links
  to it (rocket, « Where to start? »); the languages are the flags hung in the house's attic (`Flags.astro`).
- `src/lib/manual.ts` — **the user manuals** (`manual` of `projects.yaml`): their chapters are read at build time from `docs/content/*.md` of the
  repository, link by link from the welcome page, and **published on this site** by `src/pages/projects/[slug]/manual/[...page].astro`
  (`/projects/<slug>/manual/<chapter>/`): the open book of the project's page (`ManualBook.astro`), under the same menu, so the
  visitor never leaves the site. Its pages follow the same hierarchy: no table or cover around them, the title first, the chapter's sections under it in the contents
  (folded beyond 14), one blue button (the manual's own « Get started » if it has one, then « Next chapter »). Covers on Get started (`ManualShelf.astro`). Every link to `juju35.github.io/ha-*/` is turned to these pages.
  The text belongs to the project: a wrong word or link is fixed in its repository, never here.
- `src/pages/brands.astro` — **the brands**, on shelves by aisle (`src/lib/brand-shelves.mjs` sorts them from the categories of their
  projects); a brand opens its drawer (also from `/brands/#<id>`), and « My home » is a crate of the visitor's own brands, kept in their browser.
- `src/pages/news.astro` — **the news** (menu entry « News »): the projects created this week with their capture (« Just arrived »),
  then the feature releases of the last 14 days, one line per project and day. Built from the changelogs, nothing to edit.
- `src/pages/contributing.astro` — how to help and who already did (`contributors` of `projects.yaml`): the ways to help are
  notes on a board, the coffee is served at a kiosk, each contributor has a house in the street (`src/lib/street.ts`: which one, taller
  with the projects helped). Everything is drawn by `scripts/street.py` → `public/scenes/street/*.svg` from the drawings of `ha-seasons`
  (`python3 scripts/street.py <clone of ha-seasons>`), never edit the SVG by hand.
- `src/data/projects.yaml` — **the content**: `categories`, `contributors`, `projects` (one entry per repo,
  fields documented at the top of `README.md`). Almost every update is an edit of this file only.
- `src/lib/docs.ts`, `changelog.ts`, `releases.ts` — documentation, changelog and version read from each
  repo at build time: never copy README text or versions into the YAML.
- `src/lib/header-logos.ts` / `logos.ts` — the project's own logo and the **brand logos** are read from the
  top of its README (centered `<p align="center">` blocks before the first `##`). A missing or wrong logo is
  fixed **in the project's README**, not here.
- `src/lib/projects.ts` — `CUSTOM_ICONS` for icons MDI lacks (e.g. `matterLogo`); check an MDI name exists
  in `node_modules/@mdi/js/mdi.js` before using it.
- `scripts/scenes.py` → `public/scenes/<place>-{light,dark}.svg` — the **illustrated headers**, one place per category
  (weather station, solar house, server room, school…), by day and by night: the doors of the home page, 404 (`lost`)
  and the category scenes of the presentation video. Edit the place's function and run `python3 scripts/scenes.py`, never the SVG by hand. A new
  category needs its place there and its entry in `src/lib/scenes.ts` (sky or room, ground bar, subject shown on a phone);
  `test/projects-data.test.mjs` checks both.
- `src/pages/projects/[slug].astro` — **a project's page**: it opens in the room of the house where its category lives (`src/lib/rooms.ts`,
  `ProjectRoom.astro`), the hero capture hung in a tablet; then what it does, the gallery on the same wallpaper, the installation as an assembly
  leaflet, the brands on a shelf (`BrandShelf.astro`, also on the home page), the README and changelog, and the two doors to the next projects.
  The rooms' colours and animations are in `src/styles/rooms.css`, shared with the house. A new category needs its room in `rooms.ts`.
- `src/pages/stats.astro` — the **stats page**: the garden of the profile README (the same pictures), then a library: a tower of wooden blocks drawn to scale beside a door
  (one per 25,000 lines, two to a row of 5 cm; no paper, the owner found it wasteful), every project a book as wide as its code, then the table. All computed from:
- `src/data/code-stats.json` — line counts of the stats page (`/stats/`, linked from the top bar),
  written by `scripts/code-stats.mjs` (git + cloc); `deploy.yml` recounts before each build and falls
  back to the committed snapshot. See « Keeping the stats current » below.
- `src/pages/roadmap.astro` — **the roadmap**, as the building site of the house: the `status` of an idea places it (`place()` in
  `src/lib/roadmap.mjs`): `in-progress` on the building (`BuildingSite.astro` draws its roof and the crane), `priority` and `planned`
  on a staked plot, `validation` as a blueprint on the drawing board. A summary starting with « Energy Hub 3.0: » shows that release by the title.
- `src/data/roadmap.yaml` — ideas not built yet (`new` projects and `improvement`s of a listed project); `ROADMAP.md`
  is generated from it (`node scripts/roadmap.mjs`, checked by `test/roadmap.test.mjs`). When a roadmap project ships,
  remove its entry in the same PR that adds it to `projects.yaml` (the test fails otherwise).
- `src/data/starter-rules.yaml` + `src/lib/starter.mjs` — what **Starter** (`ha-starter`) reads from this site, built at
  every deployment: `starter/catalog.json` (every project and its detection rule: when it fits a home, which card goes
  on Starter's dashboard) and `starter/news.json` (new projects and feature releases of the last 90 days, the News page's
  rule). Starter reads them every 12 hours, so a new project or rule reaches users without a Starter release:
  when a project is added, add its rule in the same PR when it has something to detect (`test/starter.test.mjs`
  checks every rule against `projects.yaml`, card types included).
- `docs/NEW-PROJECT.md` — the guide for creating a new `ha-*` repo (charter, layout, cards, headers, integrations,
  panels, translations, screenshots, tests, CI, releases, README). Update it when the owner decides a new convention.
- `src/lib/community.ts` — the **Community** space: GitHub Discussions of this repo (top bar pill, footer,
  contributions page, roadmap) and the Giscus ids (`GISCUS.repoId` / `categoryId`, from https://giscus.app, category
  « Comments » in Announcement format). `src/components/Community.astro` ends each project page and the roadmap: Ask a
  question / Suggest an idea (Discussions, title pre-filled), Report a bug (the project's issues), then the page's
  Giscus thread (`mapping: specific`, term `projects/<slug>` or `roadmap`, loaded near the end of the page, theme
  following the switch). With empty ids the section shows the links alone. When a repo is renamed, rename its thread
  title in the « Comments » category to `projects/<new-slug>` so the comments follow.
- `scripts/announce.mjs` + `.github/workflows/announce.yml` — **announcements are automatic**: on every push to `main`
  that adds a project to `projects.yaml`, each new project gets its own post in the « Announcements » category of the
  Discussions (« New card: X », tagline, hero, highlights, links to its page, repo and Marketplace). Already announced
  titles are skipped. Never post them by hand; for projects missed (workflow down, added before it existed) run
  `gh workflow run announce.yml -f slugs="ha-a ha-b"`. Preview a post with `node scripts/announce.mjs --slugs ha-x --dry-run`.
- `scripts/announce-news.mjs` + `.github/workflows/announce-news.yml` — the weekly **« What's new: <date> »** digest in
  Announcements (Sundays), kept short and readable: first **🆕 New projects** (added to `projects.yaml` since the previous
  digest: name, kind, tagline, link to its page), then **✨ Updated**, **one line per project** (newest version linked,
  first sentence of its main new feature, `(+N more)`), from the site's `releases.xml`; fix-only patches left out.
  Automatic, one post a day at most. Catch-up and redo: see the routine « post or redo the what's new digest » below.
- `src/data/discussions.yaml` + `scripts/seed-discussions.mjs` + `.github/workflows/seed-discussions.yml` — the example
  posts of each Discussions category (welcome in General, how to ask and how to install in Q&A with a marked answer, how
  to suggest in Ideas, how to share in Show and tell). Edit the YAML and run the workflow by hand
  (`gh workflow run seed-discussions.yml`): titles already posted in their category are skipped. Polls can't be
  created through the API.
- `scripts/presentation/build.py` → `public/presentation/{overview,integrations,cards}.png` — three pictures in the site's look
  for forum posts (counts per category, the flagship integrations, a few cards), served at
  `https://juju35.github.io/homeassistant-projects/presentation/<name>.png`. Run it again when the counts move
  (`python3 scripts/presentation/build.py [chromium-path]`, after `npm ci`); never edit the PNGs by hand.
- `astro.config.mjs` — `renamed`: add `"old-name": "new-name"` when a repo is renamed (old page redirects).

## Editorial rules (decided by the owner — keep them)
- **Never mention IPTV / `ha-iptv`** anywhere on the site.
- English everywhere; in lists of languages, **French first**.
- `highlights`: short English phrases, no trailing period, quoted when they contain `:`, `'` or `#`;
  describe what the user gets, not the implementation. `keywords`: add French and brand terms for search.
- Captures come **only from the project's repo** (`screenshots/` on `main`) and must also be shown in its
  README; dark twins (`X-dark.png`) are found automatically, set `dark` only when the name differs.
  One tab (`group`) per card/variant; animations under `animations`. Check every new file answers 200:
  `curl -sI https://raw.githubusercontent.com/juju35/<repo>/main/screenshots/<file>`.
- Icons: catalog cards all use the site's icon on their tab (`icon` + `accent`); a card's page uses its card icon, an
  integration's page its own README icon, shown whole (never cropped to a circle). For a new project, take
  `icon`/`accent` from its brand icon (integrations) or card pastille.
- **Archived repositories are ignored**: never add an archived or deprecated repo to the site, nor its news, captures
  or brands. When a listed project gets archived, delete its entry from `projects.yaml` (and its `worksWith` / `packs`
  references) and map its slug to the replacing project in `renamed` (`astro.config.mjs`) so the old page redirects.
- Projects still being built: `wip: true` (+ optional `wipNote`, what works and what is missing) gives the tile a
  moving hazard-tape « Work in progress » corner ribbon and a « Beta » chip, and the page the illustrated banner
  (`WipBanner.astro` / `WipScene.astro`: sun in a hard hat, crane lowering a panel, battery charging, link to the
  repo's issues). The project's README carries the same scene as `images/wip.svg` under its logo (skipped as a logo by
  `header-logos.ts`). Remove `wip` and the README banner together once the project is stable.
- `contributors`: only people who actually opened a PR / supplied a patch or translation — one tile per
  login, several entries allowed.
- Themes are a kind of their own (`kind: theme`); dashboard plugins without card types show as such.
- Layout follows the ha-* card charter (« C · Rayons illustrés »: one illustrated 90 px header per
  category, each a place of its own). Check rendering in **Safari/WebKit**. Keep share pictures, home-screen icons, the official
  Marketplace badge colour and the rounded Buy Me a Coffee button. No mention of the owner's city.
- Visual reworks: propose design options to choose from before implementing.
- **What's new** (`src/lib/whats-new.ts`, `src/lib/news.mjs`, `src/pages/news.astro`): the News page (not the home page, which has no news section) must highlight
  **new projects** (badged `New` via `newSlugs()`) and **major feature additions** (`### Features` / `### Breaking changes`,
  with multi-feature and `x.0.0` releases ranked ahead of small single-item tweaks). Never let fix-only or maintenance patch
  releases (`### Fixes`, `1.0.1`…) crowd out new projects or feature releases.

## Routine: "update the site with the news and the new projects"
1. Clone the sources: for each slug of `projects.yaml` (and any new repo), skipping archived repos, fetch
   `https://raw.githubusercontent.com/juju35/<slug>/main/{README,CHANGELOG}.md` (the GitHub API is not
   reachable from the sandbox; raw files are).
2. **New repos**: the sandbox cannot list the owner's repos — ask, or take the names from the conversation. Skip
   archived ones; if a listed project's README or the owner says it is archived, remove it as described above.
   Add an entry (category, kind/withCard, icon, accent, tagline, summary, highlights, homeassistant from
   `hacs.json`, keywords, worksWith both ways, cardTypes, hero/screenshots/animations from its README).
3. **News**: read the CHANGELOG sections dated after the last site commit (`git log -1 --format=%ci`);
   keep `### Features` that matter to a user (new devices, sections, panels, integrations), skip editor-only
   options, fixes and maintenance. Reflect them in `highlights`/`tagline`/`keywords` and add the new
   captures the README now shows.
4. List the README captures not yet on the site (compare `screenshots/…` refs with the YAML) and add the
   ones tied to the news.
5. **Every site update also refreshes these four**, in the same PR, without being asked:
   - the **presentation video** (`public/video/tour.mp4`), with the new sidebar panels added to `video/content.yaml` `panels`;
   - its **thumbnail** (`public/video/tour.jpg`), see below;
   - the **share picture** shown when the site is sent in a message or posted (`og.png`): drawn by the build, so check the
     deployed one shows the new counts and that the home page's `og:image` has a new `?v=`;
   - the **brands page**: new README logos come by themselves, but add the ids of services, protocols and add-ons to
     `src/lib/brand-kinds.mjs`, or they are listed as brands.

   **Video thumbnail**: the picture shown on the home page's airship, on the living room's TV and under the search on narrow screens
   (`TourLink.astro`; they open the player, `TourDialog.astro`), `public/video/tour.jpg`, is a frame of the video's intro,
   with the counts of projects, cards, integrations, brands, animations and panels baked in — it does **not**
   follow `projects.yaml` by itself. Whenever a project is added or removed (or the counts moved), regenerate
   the English video and its poster in the same PR (see the next routine: `build.py --lang en`,
   `render.py --lang en`, then `render.py --lang en --site`) and check `tour.jpg` shows the new counts.
   The video's intro has the look of the **juju35 banner**: `scripts/share_banner.py` cuts it into its backdrop (`video/assets/intro.jpg`)
   and traces its lettering (`src/assets/banner-{name,line}.svg`): run it again when the banner changes.
   The share pictures show what the page opens on (`src/lib/og.ts`): the house for the site (live counts on the roof), and for a project the
   room of its category with its hero capture in a tablet. The words are sized to stay above the furniture.
   **Share pictures** (the thumbnails of the home `og.png` and of every project page `og/<slug>.png`) are drawn at
   build time from `projects.yaml` and the hero capture, so they are always current on the site — but messaging apps
   and social sites cache them **by URL**. The pages therefore link them as `og/<slug>.png?v=<hash of the PNG>`
   (`versionedImage` in `src/lib/og.ts`, used by `Base.astro`): never link a share picture without it. After a build,
   check the picture of every new or changed project (`dist/og/<slug>.png`: title, tagline, kind, hero) and that
   its page's `og:image` carries a new `?v=`.
6. **Code statistics**: whenever a project is added, removed (archived) or renamed, rerun `node scripts/code-stats.mjs`
   and commit the new `src/data/code-stats.json` in the same PR (see « Keeping the stats current »).
7. **Announcements**: nothing to do — merging the PR posts one announcement per new project (`announce.yml`). After the
   merge, check the « Announce new projects » run is green and the posts are in the Announcements category.
8. `npm test`, background build, PR titled like `feat: add X and this week's new features (#n)`.

## Keeping the stats current
The stats page must always count **exactly the projects of the site**, and recently.
- **Every deploy recounts**: the « Code statistics and garden data » step of `deploy.yml` overwrites the snapshot before the build. It
  is `continue-on-error`, so a failure does not stop the deploy but silently publishes the **committed snapshot**:
  when touching the site, check the date shown on `/stats/` (« counted on … », `generated` in the JSON). If it is
  older than the last deploy, open the « Code statistics and garden data » step of the last `deploy.yml` run, fix the cause (cloc
  install, a clone that fails, a renamed repo) and refresh the snapshot.
- **Refresh the committed snapshot** (`node scripts/code-stats.mjs`, needs `cloc`: `npm i -g cloc` or apt) in the same
  PR as any change to the list of projects — new project, archived project removed, repo renamed (new slug). The
  unit test fails if the JSON counts a slug that is no longer in `projects.yaml` (archived or IPTV repos must never
  be counted); a new project missing from the JSON passes but is absent from the page until the next deploy.
- Also refresh it when changing what is counted (`category()` in `src/lib/code-stats.mjs`, the exclusions in
  `scripts/code-stats.mjs`) and keep the page text (« Blank lines and comments are left out… ») and the
  `code-stats.test.mjs` cases in line with those rules.
- A refresh-only PR is `chore: refresh the code statistics`. Never edit the JSON by hand.

## Routine: "post or redo the what's new digest"
Announcements are posted by the workflows (author `github-actions`), never by hand. Nobody can **edit** such a post
afterwards: the workflow token gets `FORBIDDEN` on `updateDiscussion`, and GitHub shows no edit button on a bot's post,
even to the owner. To change one, **delete it and post it again**:
1. **Preview first**, in the log of a dry run (the sandbox cannot read the site's feed):
   `gh workflow run announce-news.yml -f since=YYYY-MM-DD -f dry_run=true`, then read the post in the run's log
   (`gh run view <id> --log`). Locally, after a build: `node scripts/announce-news.mjs --dry-run --feed dist/releases.xml --since YYYY-MM-DD`.
   Fix the format in `scripts/announce-news.mjs` (+ `test/announce-news.test.mjs`) and merge before going on.
2. **Delete the old post** (it is permanent: ask the owner first, naming the discussion number and title). Only a person
   signed in as juju35 can: on its page, « Delete discussion », then confirm. Neither the workflow token nor the
   sandbox's API access can delete it.
3. **Post again**: `gh workflow run announce-news.yml -f since=YYYY-MM-DD` (the same start date as the deleted post). The
   run skips the day when a « What's new: <today> » post still exists, so check the old one is really gone. Then read
   the run's log for the new URL (`… new, … updated: https://github.com/…/discussions/<n>`) and open it.

The same goes for a new-project announcement (`announce.yml`): delete it, then
`gh workflow run announce.yml -f slugs="ha-x"`; a title still present is skipped.

## Routine: "regenerate the presentation video"
Everything is in `video/` (see `video/README.md` for the scene list and what to edit):
```sh
(cd video && npm ci) && pip install pyyaml pillow playwright
python3 video/build.py --lang fr && python3 video/render.py --lang fr --still 5.5   # check the stills first
python3 video/render.py --lang fr        # then en; output in video/dist/ (git-ignored)
python3 video/render.py --lang en --site # web copy + poster in public/video/, played on the home page
```
The poster `tour.jpg` is only rewritten by `--site`: a stale poster (old counts) means the video was not
regenerated after the last new project.
Counts, categories, brand logos and project tiles follow `projects.yaml` and the READMEs automatically;
captures, animations and spotlight texts are chosen in `video/content.yaml` and `video/i18n/<lang>.yaml`.
Keep the owner's video rules listed at the end of `video/README.md` (no IPTV, no YAML, light background…).

## Conventions
- Prefer YAML over UI configuration; keep changes minimal; test iteratively.
- The `ha-*` repos stay **independent** and untouched by the site: anything missing (logo, capture,
  section) is fixed in that repo's README first.
- Call it the **Marketplace** (Home Assistant 2026.11), not HACS.
- Reply to GitHub issues in the **language of the issue / reporter**.
