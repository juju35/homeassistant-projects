# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Home control

| Idea | What | Status |
|---|---|---|
| **Home Inventory** `ha-home-inventory` | Find an item by room, cupboard and box, or scan a QR code to see a box’s contents and photos. | In progress |

### Garden, pool & pets

| Idea | What | Status |
|---|---|---|
| **Bird Observatory** `ha-bird-card` | Collect species spotted in the garden, replay recorded calls and see when each bird last visited. | In progress |
| **Bathing Water France** `ha-baignades-france` | Compare nearby beaches and lakes by their latest water samples, past results and reported closures. | In progress |
| **Forest Access France** `ha-forets-france` | Check published access restrictions and their validity dates before heading out for a walk. | To validate |
| **Geocaching** `ha-geocaching-card` | Plan a family hunt around nearby caches and keep a map of finds. | Planned |

### Appliances & media

| Idea | What | Status |
|---|---|---|
| **Pottery Kiln** `ha-pottery-card` | Compare kiln temperature with the firing schedule through ramps, holds and cooling, then review energy use. | Planned |
| **Model Railway** `ha-model-railway-card` | Show occupied sections on a track plan and control points and signals through JMRI over MQTT. | Planned |
| **Pinball and Arcade** `ha-pinball-card` | Track high scores, power use and service dates for each machine. | To validate |
| **Window cleaning robots** `ha-window-cleaner` | See whether the robot is on the glass, cleaning or returning, along with its cleaning mode and battery level. | In progress |

### Network & smart home

| Idea | What | Status |
|---|---|---|
| **Fibre France** `ha-fibre-france` | Get notified when Arcep publishes a change in fibre eligibility for your building. | Planned |
| **Mobile Antennas France** `ha-antennes-france` | Map nearby mobile sites by operator and technology and flag newly listed antennas. | Planned |
| **Dashboard Analytics** `ha-dashboard-analytics` | See which dashboard views people open and which controls they use most often. | To validate |
| **Sensor Drift** `ha-sensor-drift-card` | Compare nearby sensors over several weeks to spot readings that gradually diverge. | In progress |
| **Device Latency** `ha-latency-card` | Measure the delay from a command to a reported state change and compare response times by device. | Planned |
| **Live Device Map** `ha-digital-twin-card` | Watch commands and state changes travel between devices and automations on a live diagram. | Planned |

### Car & travel

| Idea | What | Status |
|---|---|---|
| **Roadworks France** `ha-travaux-france` | Show nearby closures and roadworks on France’s non-concession national road network, with end dates when available. | Planned |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Board Games** `ha-board-game-card` | Pick a game from the family collection by player count and time available, then record the scores. | Planned |
| **Darts** `ha-darts-card` | Tap a dartboard to score 301, 501 or Cricket and keep a household leaderboard. | Planned |
| **Time Capsule** `ha-time-capsule-card` | Seal family photos and messages until a chosen date, with a countdown to the opening. | Planned |
| **Music Practice** `ha-music-practice-card` | Log practice sessions by instrument and piece and follow progress towards a weekly goal. | Planned |
| **Escape Game** `ha-escape-game` | Create puzzles that use real sensors as clues and trigger lights or sounds when a team solves them. | Planned |

### Everyday

| Idea | What | Status |
|---|---|---|
| **Home Brewery** `ha-beer-card` | Follow each batch from starting gravity to bottling with temperature curves and estimated alcohol content. | Planned |
| **Sourdough** `ha-sourdough-card` | Log starter feeds, mark the rise in the jar and compare the time to peak across batches. | Planned |
| **Loans and Returns** `ha-borrow-card` | Keep track of items lent and borrowed, with a photo, a name and a reminder to return them. | Planned |
| **Property Sales France** `ha-dvf-france` | Explore nearby sales and compare prices per square metre by property type and year. | Planned |
| **Recycling Centres France** `ha-dechetteries-france` | Find an open centre that accepts the items you need to drop off and check its access rules. | To validate |
| **Pharmacies France** `ha-pharmacies-france` | Find nearby pharmacies with published opening hours, contact details and services. | To validate |
| **Sewing Studio** `ha-sewing-card` | Match fabric and thread stock to patterns and track machine hours and needle changes. | Planned |
| **Neighbourhood** `ha-neighbourhood-card` | Bring local notices, new shops, roadworks and upcoming events together within a chosen radius. | Planned |

### Maintenance

| Idea | What | Status |
|---|---|---|
| **House Memory** `ha-house-memory` | Keep paint references, tile sizes, measurements and renovation notes for each room. | Planned |

## Improvements of existing projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Tap water history** — [ha-hubeau](https://github.com/juju35/ha-hubeau) | Compare nitrate and pesticide levels across dated samples from the same water network and highlight changes over time. | Planned |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Market producers** — [ha-sorties-france](https://github.com/juju35/ha-sorties-france) | Filter recurring food markets by product and show which producers are expected on each date when organisers list them. | To validate |

### Everyday

| Idea | What | Status |
|---|---|---|
| **Home Replay** — [ha-timeline-card](https://github.com/juju35/ha-timeline-card) | Move a time slider through recorded events to reconstruct room and device states at a chosen moment. | Priority |

### Maintenance

| Idea | What | Status |
|---|---|---|
| **Automation Conflicts** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Spot automations that send opposing commands to the same device within seconds of each other. | Planned |
| **Test automation branches** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Supply a mock trigger and temporary entity states in Dry run to see which choose or if branches would run. | Planned |
