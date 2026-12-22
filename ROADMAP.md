# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Hub'Eau water open data** `ha-hubeau` | French water open data, with cards: nearby river levels and flood warnings, the tap water quality of your town, groundwater and drought | In progress |
| **Surf and swell card** `ha-surf-card` | Swell, period, wind and direction at your spots, with the best slot of the day | Planned |

### Energy

| Idea | What | Status |
|---|---|---|
| **Grid carbon intensity card** `ha-carbon-card` | Match hourly RTE carbon intensity to household consumption to estimate emissions and find low-carbon hours. If only the grid signal is available, extend ha-ecowatt-card. | To validate |
| **Electricity offer comparator integration and card** `ha-tariff-card` | Replay the actual Linky load curve against Base, peak/off-peak, Tempo and weekend rates. Show annual savings and suitable subscribed power on the card. | In progress |
| **Generator card** `ha-generator-card` | A backup generator: fuel, running hours, service, automatic starts during outages and monthly tests | Planned |

### Home control

| Idea | What | Status |
|---|---|---|
| **Wine cellar card** `ha-wine-cellar-card` | Check whether an existing inventory can supply bottle locations and drinking windows to suggest wines to open this year. | To validate |
| **Second home** `ha-second-home` | A second home from afar, with a panel: frost protection, alarm, humidity, outages, last visits, a « ready for arrival » check and preheating before you come | In progress |

### Garden, pool & pets

| Idea | What | Status |
|---|---|---|
| **Outdoor panel** `ha-outdoor-panel` | One sidebar panel for outside: garden, vegetable garden, greenhouse, chicken coop, beehives, compost, frost, pool, mower, pumps and plants | In progress |

### Security & presence

| Idea | What | Status |
|---|---|---|
| **Security panel** `ha-security-panel` | Alarm, cameras, locks, openings, detectors, doorbell and presence on one page, with an « is everything closed? » check before leaving or going to bed | In progress |
| **Data breach card** `ha-breach-card` | Check how to query Have I Been Pwned privately and flag new breaches without exposing family email addresses on the dashboard. | To validate |

### Appliances & media

| Idea | What | Status |
|---|---|---|
| **Cooking probe and connected grill card** `ha-cooking-card` | Meat probes, BBQ thermometers and connected grills (Meater, Inkbird and more, plus the Napoleon Home and Weber Connect Unofficial integrations): grill temperature with animated flames, each probe against its target and doneness, time left from the trend, gas tank or hub battery, and a ready alert | In progress |

### Network & smart home

| Idea | What | Status |
|---|---|---|
| **VPN card** `ha-vpn-card` | Tailscale, WireGuard and NetBird peers: online or not, last handshake, exit node, traffic and an alert when a remote node drops | In progress |
| **MQTT broker card** `ha-mqtt-card` | The MQTT broker: connected clients, messages per second, the busiest topics and the clients gone quiet | In progress |

### Servers & homelab

| Idea | What | Status |
|---|---|---|
| **Local AI server card** `ha-ai-card` | Check which servers expose loaded models, VRAM, token throughput and queue depth. Track cloud API costs separately where available. | To validate |
| **Cloud bill card** `ha-cloud-bill-card` | Check provider billing APIs for usage-based costs, monthly projections and increases by service. Keep fixed fees in ha-subscriptions-card. | To validate |

### Car & travel

| Idea | What | Status |
|---|---|---|
| **Camper van and boat card** `ha-van-card` | A camper van, a van or a boat: the leisure battery, fresh and grey water tanks, gas, onboard solar and position | Planned |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Sleep card** `ha-sleep-card` | Compare sleep duration, regularity and trends per person once sleep sensors from different providers report comparable data. | To validate |
| **Medication tracking integration and card** `ha-medication-card` | Validate persistent dose records and stock tracking across restarts before showing daily doses, missed entries and refill reminders in a companion card. | To validate |
| **Care panel** `ha-care-panel` | Validate activity, door and fall sensors and test inactivity alerts for false alarms before combining them with medication reminders. | To validate |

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
| **E-bike profile** — [ha-vehicle-card](https://github.com/juju35/ha-vehicle-card) | Electric bikes from Bosch eBike, Cowboy, VanMoof and more: battery, range, distance, service and anti-theft | Planned |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Pocket money and rewards** — [ha-chores-card](https://github.com/juju35/ha-chores-card) | Link chore rewards to a balance and savings goals for each child, with recurring allowance entries. | Planned |
| **Library loans** — [ha-family-panel](https://github.com/juju35/ha-family-panel) | Library loans: the books borrowed by each child, their return dates and the reservations ready | Planned |

### Maintenance

| Idea | What | Status |
|---|---|---|
| **Equipment warranties** — [ha-maintenance](https://github.com/juju35/ha-maintenance) | Warranties and invoices of the home's equipment: when each warranty ends, the after-sales contact and the manual | Planned |
