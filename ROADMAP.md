# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Energy

| Idea | What | Status |
|---|---|---|
| **Standby Card** `ha-standby-card` | The home's standby power: its baseload, the devices left on standby and what they cost in a year | Planned |
| **Energy Budget Card** `ha-energy-budget-card` | A monthly energy budget: the projected bill and the overruns, month after month | Planned |
| **Heating Cost Card** `ha-heating-cost-card` | The cost of heat compared by energy: electricity, heat pump, gas, oil, pellets and wood | Planned |

### Home control

| Idea | What | Status |
|---|---|---|
| **Garage Card** `ha-garage-card` | An illustrated garage: its doors, the vehicles parked inside, occupancy, lights and alerts in one scene | Planned |

### Garden, pool & pets

| Idea | What | Status |
|---|---|---|
| **Greenhouse Card** `ha-greenhouse-card` | An illustrated greenhouse: temperature, humidity, ventilation, watering and growing conditions | Planned |
| **Vegetable Garden Card** `ha-vegetable-garden-card` | The vegetable garden plot by plot: what is sown or planted, the calendar of care and the harvest log | Planned |
| **Chicken Coop Card** `ha-chicken-coop-card` | The chicken coop: automatic door, eggs laid, feed and water levels | Planned |
| **Beehive Card** `ha-beehive-card` | Each beehive: its weight, temperature and humidity, and how its activity evolves | Planned |
| **Compost Card** `ha-compost-card` | The compost bin: temperature, moisture, when to turn it and how far it has matured | Planned |
| **Frost Card** `ha-frost-card` | Ground frost risk for the coming nights, and when to protect your plantings | Planned |

### Everyday

| Idea | What | Status |
|---|---|---|
| **Subscriptions Card** `ha-subscriptions-card` | Your digital subscriptions: the next renewals, the monthly and yearly budget, trials that end | Planned |

## Improvements of existing projects

### Climate & weather

| Idea | What | Status |
|---|---|---|
| **Fireplace and wood stove sessions** — [ha-heating-card](https://github.com/juju35/ha-heating-card) | Fires lit, flue temperatures and the next chimney sweep for wood stoves and fireplaces | Planned |

### Energy

| Idea | What | Status |
|---|---|---|
| **Gas bottles** — [ha-tank-card](https://github.com/juju35/ha-tank-card) | Butane and propane bottles: estimated level, autonomy and the changeover valve | Planned |
| **Power margin and load shedding** — [ha-house-rules](https://github.com/juju35/ha-house-rules) | The margin left before the subscribed power is exceeded, and the loads that were shed | Planned |
| **Abnormal and continuous water use** — [ha-utility-meter-card](https://github.com/juju35/ha-utility-meter-card) | Water flowing without a break during the day too, and use far above the usual | Planned |

### Home control

| Idea | What | Status |
|---|---|---|
| **Septic tank** — [ha-tank-card](https://github.com/juju35/ha-tank-card) | A septic tank that fills up: its level estimated from the water meter, and when to empty it | Planned |

### Garden, pool & pets

| Idea | What | Status |
|---|---|---|
| **Spa heating and bath cost** — [ha-pool-card](https://github.com/juju35/ha-pool-card) | Spa heating time to temperature, filtration and the cost of a bath | Planned |

### Appliances & media

| Idea | What | Status |
|---|---|---|
| **Coffee machine consumption** — [ha-smart-appliance-card](https://github.com/juju35/ha-smart-appliance-card) | Beans and water used, cups made and the descaling countdown of coffee machines | Planned |
| **Water filters and reverse osmosis** — [ha-water-softener-card](https://github.com/juju35/ha-water-softener-card) | Filter cartridges and reverse osmosis units beside the softener: litres filtered and life left | Planned |
| **Spare cartridges stock** — [ha-printer-scanner-card](https://github.com/juju35/ha-printer-scanner-card) | The spare ink and toner cartridges at home, and how long they last at your pace | Planned |

### Network & smart home

| Idea | What | Status |
|---|---|---|
| **Connection quality by use** — [ha-speedtest-card](https://github.com/juju35/ha-speedtest-card) | Whether the connection is good enough for streaming, remote work and gaming | Planned |
| **Internet outages history** — [ha-internet-box-card](https://github.com/juju35/ha-internet-box-card) | The history of the connection's outages and the provider's availability, month by month | Planned |

### Servers & homelab

| Idea | What | Status |
|---|---|---|
| **Domain availability** — [ha-certificate-card](https://github.com/juju35/ha-certificate-card) | Domains with their expiry, DNS records and whether they answer, in one list | Planned |

### Maintenance

| Idea | What | Status |
|---|---|---|
| **Devices powered by a switched plug** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Devices behind a smart plug that is switched off are expected to be down: no reload, no silent-device alert, no notification | Planned |
| **Outage and automation diagnostics** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Why devices dropped together, why an automation did not run and why the Sentinel acted or not, on one timeline | Planned |
| **Guided repairs and deeper checks** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Broken references fixed with a preview, a backup and a check afterwards; templates and configuration reviewed; findings snoozed or excluded | Planned |
| **Network health in depth** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Zigbee, Z-Wave, Matter, Thread and ESPHome health, a check for one failing device and single points of failure backed by network evidence | Planned |
| **Energy and statistics quality** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Gaps, jumps and unit problems in Energy and long-term statistics, with corrections previewed and imported data kept | Planned |
| **Access, voice and debug sessions** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | An admin audit of sessions and exposed access, Assist pipeline health and time-limited debug logging restored by itself | Planned |
| **Maintenance workflows** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Inventory and helper reviews, safer backups and updates, maintenance windows, health events for automations and a richer weekly report | Planned |
