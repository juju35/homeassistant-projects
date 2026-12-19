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
| **Devices powered by a switched plug** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Declare the devices behind a smart plug: when it is off they are expected to be down, with no reload, silent-device alert or notification | Planned |
| **YAML dashboards edited on disk** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Pick up a YAML dashboard changed on disk without waiting for Home Assistant to reload it | Planned |
| **Outage diagnosis** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | When devices drop: the first one affected, how many went with it, repeated disconnects, integration errors at the time, and why the Sentinel acted or not | Planned |
| **Why an automation did not run** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Traces, logbook and history on one timeline: missed triggers, failed conditions, invalid targets and stopped runs, with a condition preview that calls nothing | Planned |
| **Guided repairs** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Replace or remove a broken reference with a preview and a diff, a backup first and a check afterwards; YAML stays a link to the editor | Planned |
| **Template review** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | An on-demand check of templates: restricted functions, numbers compared with text, impossible conditions, undefined variables and stale attributes, without running them | Planned |
| **More configuration checks** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Split device references, device triggers, mismatched action domains, unknown condition or trigger types, invalid icons, missing views and themes, with the exact path | Planned |
| **Unused items, checked twice** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Before calling something unused, review it against dynamic references, YAML and incomplete inventories | Planned |
| **Single points of failure** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Name a relay as a single point of failure only with evidence from the network itself, not from dependency paths alone | Planned |
| **Snooze and exclude findings** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Snooze a finding for a while, exclude by label or rule with the reason shown, and get notified when a finding appears, comes back or clears | Planned |
| **Network health in depth** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Zigbee routes and weak links, Z-Wave node health, Matter reachability, the Thread network inventory and ESPHome logs in Silent devices | Planned |
| **Fix one device** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | A connectivity check for one failing device and, where supported, a confirmed re-interview or reconfiguration, with its outcome recorded | Planned |
| **Energy data quality** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Check Energy sources, solar forecasts, units and statistics: gaps, sudden jumps, loads that never stop, use by area or device, and the impact of changing a source | Planned |
| **Statistics maintenance** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Storage per statistic, unit changes and historical corrections previewed with their time range and an export, imported and Energy data kept | Planned |
| **Temporary debug sessions** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Debug logging for one integration for a set time, the level restored by itself, a redacted report, and a scoped MQTT listener | Planned |
| **Access review** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Sessions, reauthentications, new devices, exposed entities, voice and cloud access in one admin audit, with the effect of revoking shown first | Planned |
| **Assist health** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Voice pipelines checked: dependencies, preferred engines, recent failures and sentence matching, without acting on devices | Planned |
| **Inventory review** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Empty floors and areas, unused labels, blueprints and integrations, obsolete customizations, each with its evidence of use before any removal | Planned |
| **Helpers and groups** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Source chains, invalid members, sampling windows, thresholds and schedules of helpers, with membership changes previewed | Planned |
| **Dashboards and resources** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Which cards use each resource and icon, unusable local icons, publicly served files, and a repair preview with a restore point per view or card | Planned |
| **Safer backups and updates** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Retention previewed by location, the last good backup protected, blueprint updates reviewed and compatibility warnings before a batch update | Planned |
| **Maintenance windows** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Pause chosen automations for a while, see the time left, and restore exactly what was changed, even after a restart | Planned |
| **Health events for automations** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Events for stale, flapping and recovered devices, integration failures, repairs and updates, with cooldowns to avoid notification storms | Planned |
| **Richer weekly report** — [ha-system-hub](https://github.com/juju35/ha-system-hub) | Recurring faults, high-impact dependencies, open repairs and recovery rates, each linked to its view | Planned |
