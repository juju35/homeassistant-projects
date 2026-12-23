# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Natural and industrial risks of your town (France)** `ha-risques-france` | French open data from Géorisques, with a card: earthquakes, clay soils, radon, industrial sites and the natural disaster orders of your town | Planned |

### Home control

| Idea | What | Status |
|---|---|---|
| **Holiday rental panel** `ha-rental-panel` | A holiday let in one sidebar panel: arrivals and departures from the booking calendars, temporary lock codes, cleaning and heating between two stays | To validate |
| **E-paper displays** `ha-epaper` | The ha-* cards redrawn for e-paper screens: bins, school, weather and calendar in few colours, refreshed only when something changes | To validate |

### Security & presence

| Idea | What | Status |
|---|---|---|
| **Presence radar card** `ha-radar-card` | mmWave radars such as the LD2450: the room seen from above, the people in it live, and detection zones drawn on the plan with a finger or the mouse | Planned |
| **Intrusion card** `ha-intrusion-card` | Banned addresses and attacks by service and country, from CrowdSec or Fail2ban. Check first how to read the decisions from Home Assistant. | To validate |

### Network & smart home

| Idea | What | Status |
|---|---|---|
| **SMS integration and card** `ha-sms` | Send and receive text messages through a 4G modem or USB stick: commands from allowed numbers only, and a fallback for Notify Hub when the Internet is down | Planned |
| **ESPHome card** `ha-esphome-card` | Every ESPHome device: online or not, version, Wi-Fi signal, last restart, and the updates to run together | Planned |

### Servers & homelab

| Idea | What | Status |
|---|---|---|
| **Kubernetes card** `ha-kubernetes-card` | Nodes, failing pods, deployments and updates of a cluster. Check first what the existing integrations expose. | To validate |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Baby care card** `ha-baby-care-card` | Feeds, diapers, naps and growth from Baby Buddy, with the time since the last one and one-tap logging | Planned |

### Everyday

| Idea | What | Status |
|---|---|---|
| **Documents card** `ha-documents-card` | Paperless-ngx: the inbox to sort, the latest scans, a search and the documents with a deadline | Planned |
| **Household budget card** `ha-budget-card` | The month's envelopes and what is left to spend, from Firefly III or Actual Budget, with the amounts hidden until tapped | Planned |

## Improvements of existing projects

### Home control

| Idea | What | Status |
|---|---|---|
| **Indicators in the room overview** — [ha-room-card](https://github.com/juju35/ha-room-card) | The indicators of the room cards, on the tiles of the overview card too (issue #195) | Planned |

### Security & presence

| Idea | What | Status |
|---|---|---|
| **Recordings timeline** — [ha-camera](https://github.com/juju35/ha-camera) | A timeline to browse a camera's recordings and jump to a moment (issue #151) | Priority |
| **Overlay that hides itself** — [ha-camera](https://github.com/juju35/ha-camera) | The controls and badges over the video fade out after a few seconds and come back on tap (issue #149) | Planned |
| **Another stream in full screen** — [ha-camera](https://github.com/juju35/ha-camera) | Choose a different stream for full screen, such as SD in the card and HD in full screen (issue #148) | Planned |

### Car & travel

| Idea | What | Status |
|---|---|---|
| **Bike share stations** — [ha-public-transport](https://github.com/juju35/ha-public-transport) | Bikes and free docks at your bike share stations, next to the departures | Planned |
| **Park and ride spaces** — [ha-public-transport](https://github.com/juju35/ha-public-transport) | Free spaces in the park and ride car parks of the network, also useful to Commute Card | Planned |
