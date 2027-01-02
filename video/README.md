# Presentation video

A ~7 min 1080p video of all the `ha-*` projects, in French and English, generated from the same
data as the site: `src/data/projects.yaml`, each project's README (logos, brand logos) and the
captures and animations of each repo. Nothing in it is hand-animated: when projects, brands or
animations change, run it again and the numbers and scenes follow.

## Generate

```sh
pip install pyyaml pillow playwright && python3 -m playwright install chromium   # once
(cd video && npm ci)                    # MDI icons + flag-icons, once
python3 video/build.py --lang fr        # fetch READMEs, logos, captures, GIF frames → video/.cache/
python3 video/render.py --lang fr       # ~10 min with 3 browsers → video/dist/projets-home-assistant-fr.mp4
```

`--lang en` gives `video/dist/home-assistant-projects-en.mp4`. The site's home page plays the
English one: `python3 video/render.py --lang en --site` writes a lighter copy (`public/video/tour.mp4`)
and its poster (`tour.jpg`); update `TOUR_MINUTES` in `src/lib/tour.ts` if the length changed. Needs `ffmpeg` and access to
`raw.githubusercontent.com`. Every build fetches the READMEs, logos, captures and animations again,
so the video shows the repos as they are now (`--offline` reuses `video/.cache/`).

Check before a full render, and redo only what changed:

```sh
python3 video/render.py --lang fr --still 5.5     # one JPEG per scene → video/.cache/still-fr-NN.jpg
python3 video/render.py --lang fr --scenes 3,13   # re-render those scenes, then join the video again
```

## Scenes

| # | Scene | Content from |
|---|-------|--------------|
| 0 | Intro, the juju35 banner (`scripts/share_banner.py`): projects, cards, integrations, themes, brands, animations, panels | counted from `projects.yaml` and READMEs |
| 1 | Start here: House Card by day, by night, in six kinds of houses and in three of its views, then Starter in three steps | `content.yaml` `start`, texts in `i18n/<lang>.yaml` `start` |
| 2 | Wall of brand logos | README header logos (same rules as `src/lib/header-logos.ts`) |
| 3 | Works with almost every integration: device types → card | `content.yaml` `domains` |
| 4–11 | Spotlights: an animated « Smart » demo + « Simple » points and the panel, then a tour of its main screens (all but Seasons and Notify Hub) | `content.yaml` `focus`, demos in `scene.html` (`demoSC`, `demoSH`, `demoHR`, `demoEH`, `demoMT`) |
| 12–24 | One scene per category: its illustrated header (`public/scenes`), tiles, « works with » logos, 3 animations | `projects.yaml` + `content.yaml` `categories` |
| 25–26 | Sidebar panels, in a browser window | `content.yaml` `panels` |
| 27 | Animation grid | `content.yaml` `montage` |
| 28 | Light and dark: a wipe between the two themes | `content.yaml` `twins` |
| 29 | Languages with flags | `content.yaml` `languages` |
| 30 | Site link, key numbers, owner photo, Buy Me a Coffee | `assets/me.jpg` |

## Edit

- **Which captures/animations** a scene shows: `content.yaml` (`anim` = file of the project's
  `animations`, `shot` = file of its `screenshots/` or `hero`).
- **Texts**: `i18n/<lang>.yaml` (category labels, device types, spotlight tagline and « Simple » points,
  caption overrides). `scene.html` is written in English; `i18n/fr.yaml` `ui` lists the exact
  English snippets and their French replacement — change both when you change an English string
  (`render.py` stops if a snippet is no longer found).
- **Tour of a panel** (second half of a spotlight): `tour` of its `focus` entry in `content.yaml` (captures, icons, seconds)
  and in `i18n/*.yaml` (title and line of each screen, same order).
- **New spotlight**: add it to `content.yaml` `focus` and `i18n/*.yaml` `focus`, and write its demo
  function in `scene.html` (register it in the `demo` map of `buildFocus`).
- **New language**: add `i18n/<code>.yaml` (with `ui` pairs) and the flag mapping in `build.py` if needed.

## Rules decided by the owner

- On the site: English version only, on the home page, under the Starter banner.

- Never show IPTV / `ha-iptv`; archived projects are left out.
- Light, sober background (pale grey, faint blue haze); light-theme captures and GIFs.
- Panel captures are top-aligned, never scrolled, so the panel banner stays under the window bar.
- Never mention YAML; do not show captures with a YAML banner.
- Spotlight demos are marked « example »: their figures are illustrative.
- End: « Fait en France, en Bretagne », the owner's photo, small, and buymeacoffee.com/julienstep9.
