# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Surf and swell card** `ha-surf-card` | Swell, period, wind and direction at your spots, with the best slot of the day | In progress |

### Energy

| Idea | What | Status |
|---|---|---|
| **Grid carbon intensity card** `ha-carbon-card` | How clean the electricity grid is right now, hour by hour over the week, the hours usually clean and what the home emits | In progress |
| **Generator card** `ha-generator-card` | A backup generator: fuel, running hours, service, automatic starts during outages and monthly tests | In progress |

### Home control

| Idea | What | Status |
|---|---|---|
| **Wine cellar card** `ha-wine-cellar-card` | The bottles to open first, where they lie on the plan of their rack, and the climate of the cellar | In progress |

### Security & presence

| Idea | What | Status |
|---|---|---|
| **Data breach card** `ha-breach-card` | Check how to query Have I Been Pwned privately and flag new breaches without exposing family email addresses on the dashboard. | In progress |

### Servers & homelab

| Idea | What | Status |
|---|---|---|
| **Local AI server card** `ha-ai-card` | Check which servers expose loaded models, VRAM, token throughput and queue depth. Track cloud API costs separately where available. | In progress |
| **Cloud bill card** `ha-cloud-bill-card` | Check provider billing APIs for usage-based costs, monthly projections and increases by service. Keep fixed fees in ha-subscriptions-card. | In progress |

### Car & travel

| Idea | What | Status |
|---|---|---|
| **Camper van and boat card** `ha-van-card` | A camper van, a van or a boat: the leisure battery, fresh and grey water tanks, gas, onboard solar and position | In progress |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Sleep card** `ha-sleep-card` | Everyone's last night against their own goal, the week from bedtime to wake-up, how regular it is and the trend, whatever the tracker | In progress |
| **Medication tracking integration and card** `ha-medication` | Doses due, taken or missed for each person and pet, the week as a pillbox and the days left in each stock | In progress |
| **Care panel** `ha-care-panel` | Validate activity, door and fall sensors and test inactivity alerts for false alarms before combining them with medication reminders. | In progress |

## Improvements of existing projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Room climate overview** — [ha-smart-comfort](https://github.com/juju35/ha-smart-comfort) | Room by room: heating, airing, condensation, thermal efficiency, solar gains and the water heater, in one sidebar panel | Planned |
| **Satellite passes** — [ha-sky-card](https://github.com/juju35/ha-sky-card) | The next visible passes of the ISS and other satellites: height, direction and viewing conditions | Planned |

### Energy

| Idea | What | Status |
|---|---|---|
| **Homes without solar panels** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Add a non-solar view with Linky, Tempo, EcoWatt, monthly budget, top consumers, standby use and meters. | Planned |

### Servers & homelab

| Idea | What | Status |
|---|---|---|
| **Single sign-on activity** — [ha-homelab-panel](https://github.com/juju35/ha-homelab-panel) | Check whether Authentik and Authelia expose sign-ins, failed attempts and active sessions with read-only access. | To validate |

### Car & travel

| Idea | What | Status |
|---|---|---|
| **E-bike profile** — [ha-vehicle-card](https://github.com/juju35/ha-vehicle-card) | Electric bikes from Bosch eBike, Cowboy, VanMoof and more: battery, range, distance, service and anti-theft | In progress |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Pocket money and rewards** — [ha-chores-card](https://github.com/juju35/ha-chores-card) | Link chore rewards to a balance and savings goals for each child, with recurring allowance entries. | Planned |
| **Library loans** — [ha-family-panel](https://github.com/juju35/ha-family-panel) | Library loans: the books borrowed by each child, their return dates and the reservations ready | Planned |

### Maintenance

| Idea | What | Status |
|---|---|---|
| **Equipment warranties** — [ha-maintenance](https://github.com/juju35/ha-maintenance) | Warranties and invoices of the home's equipment: when each warranty ends, the after-sales contact and the manual | Planned |
