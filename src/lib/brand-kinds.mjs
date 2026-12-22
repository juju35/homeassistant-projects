// Brands page filter: which entries of the brands index are Home Assistant integrations (software, services,
// protocols, add-ons, a maker's own integration such as "Viessmann ViCare") rather than brands (makers, carmakers,
// operators, transport networks, companies). Ids as on the brands page (brands.ts brandId). An entry not listed is
// a brand: a new logo in a README shows as a brand until its id is added here.
// Plain module, unit-tested in test/brand-kinds.test.mjs.
export const INTEGRATIONS = new Set([
  "adguard-home", "alarmo", "alexa-devices", "alexa-media-player", "android-tv", "anniversaries", "anylist",
  "apc-ups-daemon", "apcupsd", "apex-fusion-local", "apple-find-my", "apsystems-ecu-reader", "arcane",
  "atlantic-cozytouch", "authelia", "authentik", "auto-backup", "baby-buddy", "backrest", "beach-weather", "bermuda-ble", "blitzortung",
  "bonap", "bosch-indego", "bring", "cable-modem", "caldav", "carbon-intensity-uk", "certificate-expiry", "cookidoo",
  "counter", "daikin-onecta", "deconz", "deluge", "dns-ip", "docker", "dockhand", "donetick", "duplicati",
  "duplicati-monitor", "dwd-weather-warnings", "ebusd", "eclipse-mosquitto", "edf-tempo", "electricity-maps", "emby",
  "enphase-envoy", "epg-open-epg-com", "esphome", "esphome-toug", "family-link", "fast-com", "ffmpeg",
  "filament-manager", "flightradar24", "forecast-solar", "fox-ess-modbus", "freebox-player", "freeview-epg-splitter",
  "frigate", "gardena-bluetooth", "gazpar", "glances", "google-air-quality", "google-calendar", "google-cast",
  "google-family-link", "google-find-my-device", "google-generative-ai", "google-tasks", "grocy", "ha-linky",
  "habitica", "hass-agent", "headscale", "healthchecks-io", "heos", "holiday", "home-assistant",
  "home-assistant-calendars", "home-assistant-companion-app", "home-assistant-energy", "homekit", "homekit-device",
  "huawei-solar", "hunter-hydrawise", "husqvarna-automower", "ibeacon", "icloud", "immich", "input-boolean", "iperf3",
  "jellyfin", "jellyha", "kitchenowl", "knx", "kodi", "landroid-cloud", "lg-webos-tv", "lidarr", "linky-tic",
  "lnxlink", "local-calendar", "local-tuya", "localai", "localthings", "logbook", "lunar-phase", "marees-france",
  "matter", "mealie", "melcloud", "met-no", "meteoalarm", "meteorologisk-institutt-met-no", "modbus",
  "monitor-docker", "moon", "moonraker", "mqtt", "music-assistant", "mydolphin-plus", "myelectricaldata", "myuplink",
  "myvaillant", "netdaemon-epg", "network-ups-tools", "nextdns", "nginx-proxy-manager", "noaa-tides", "nord-pool",
  "norwegian-tide", "nws-alerts", "octoprint", "ollama", "onedrive-backup", "ookla-speedtest",
  "open-charge-alliance-ocpp", "open-meteo-solar-forecast", "openmediavault", "opentherm-gateway", "openuv",
  "openweathermap", "openwrt", "opnsense", "ourgroceries", "overkiz", "owntracks", "panasonic-aquarea",
  "pentair-intellicenter", "pentair-screenlogic", "pfsense", "philips-tv", "pi-hole", "ping", "plex", "portainer",
  "programme-tnt-fr", "proxmox", "proxmox-ve", "prusalink", "public-transport", "qbittorrent", "radarr", "reef-pi",
  "remember-the-milk", "remote-calendar", "rika-firenet", "rte-ecowatt", "rte-tempo", "saint-of-the-day",
  "samba-backup", "samsung-tv", "scheduler-component", "season", "seerr", "skolengo-integration", "smart-comfort",
  "smartthings", "snmp", "solar-optimizer", "solaredge-optimizers", "solcast-pv-forecast", "somfy-mylink", "sonarr",
  "speedtest-by-ookla", "speedtest-net", "speedtest-tracker", "spoolman", "squeezebox", "sun", "system-bridge",
  "tarif-edf", "tasmota", "tautulli", "teamtracker", "technitium-dns", "teslamate", "todoist", "traccar", "traefik",
  "transmission", "ubiquiti-unifi", "ukho-tides", "unifi-protect", "uptime-kuma", "valetudo", "veolia-compteur",
  "viessmann-vicare", "waqi", "waste-collection-schedule", "weber-connect-unofficial", "wgdashboard", "what-s-on-tv",
  "whois", "wireguard", "wled", "workday", "world-tides", "world-tides-info-custom", "worx-landroid", "xiaomi-ble",
  "xiaomi-ble-mi-flora", "xiaomi-home", "xiaomi-mi-home", "xiaomi-miio", "xmltv-epg", "yahoo-finance", "z-wave",
  "z-wave-js-ui", "zehnder-comfoconnect", "zha", "zigbee", "zigbee-home-automation", "zigbee-zha", "zigbee2mqtt",
  "zoraxy",
]);

/** "integration" for a Home Assistant integration, "brand" otherwise. */
export const brandKind = (id) => (INTEGRATIONS.has(id) ? "integration" : "brand");
