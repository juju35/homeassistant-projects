# Roadmap

<!-- Generated from src/data/roadmap.yaml by `node scripts/roadmap.mjs` — edit the YAML, not this file. -->

Ideas for the `ha-*` Home Assistant projects that are not built yet. Suggestions are welcome in the issues of
the project concerned.

## New projects

### Home control

| Idea | What | Status |
|---|---|---|
| **House card** `ha-house-card` | Your home cut in half on the dashboard, a floor and a room per area: lights that light up, shutters that move, open windows, and a tap to open a room | Planned |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Local events (France)** `ha-sorties-france` | What is on near you from French open data, filtered by age, price and distance, as a calendar that Calendar Card and the Family panel can show | To validate |

## Improvements of existing projects

### Energy

| Idea | What | Status |
|---|---|---|
| **Voltage quality** — [ha-zlinky-card](https://github.com/juju35/ha-zlinky-card) | The mains voltage over 30 days, with its lowest and highest and the dips and surges outside the limits, to show your grid operator | Planned |
| **Water: leaks and full price** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: a leak alert when the water never stops at night, the standing charge and price tiers, litres per person, several meters, and suppliers that only import statistics | In progress |
| **Gas in kWh, corrected for the weather** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: gas converted to kWh with the factor of your bill, heating set apart from hot water and cooking, and use per degree day to tell a cold winter from a real drift | In progress |
| **Electricity without solar panels** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: whether your subscribed power fits your real peaks, alerts on the budget, standby use, red days and power, and what shifting to off-peak hours really saved | In progress |
| **One budget for every energy** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: electricity, water and gas in one monthly budget with its forecast, set in the panel, compared with last year, with a monthly report and a CSV export | In progress |
| **Plan ahead** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: the best time to run an appliance from the price, EcoWatt and the solar forecast, tomorrow's production, hourly prices, and a simulator for a battery, more panels or another contract | In progress |
| **Ready for automations** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: sensors for the price, cost of the day, forecast of the month, standby use, off-peak hours, solar surplus and each meter, and the share of the production lost to dirty panels | In progress |
| **What the energy was used for** — [ha-energy-hub](https://github.com/juju35/ha-energy-hub) | Energy Hub 2.0: a meal being cooked, a shower or a bath, an appliance cycle, recognised from the electricity, water and gas meters cross-checked with humidity and appliance states, in a journal with the duration, litres, kWh and cost of each, that learns from your corrections | Planned |

### Home control

| Idea | What | Status |
|---|---|---|
| **Noise level** — [ha-room-card](https://github.com/juju35/ha-room-card) | A noise tile in the environment cards, with its last 24 hours and the peaks of the night | Planned |

### Appliances & media

| Idea | What | Status |
|---|---|---|
| **Window cleaning robots** — [ha-vacuum-card](https://github.com/juju35/ha-vacuum-card) | Window robots drawn as they are, with their own states: on the glass, cleaning, returning, cleaning mode and battery | To validate |

### Family & school

| Idea | What | Status |
|---|---|---|
| **Trip details** — [ha-countdown-card](https://github.com/juju35/ha-countdown-card) | For a trip, the packing list ticked off from a to-do list and the weather at the destination | Planned |
| **Family votes** — [ha-family-panel](https://github.com/juju35/ha-family-panel) | A question for the family in the Today tab, such as tonight's film or Sunday's outing, with one vote per person | Planned |
