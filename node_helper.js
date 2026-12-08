const NodeHelper = require("node_helper");

const DEFAULT_BASE = "https://transitdata-api.ozzylac.workers.dev";

module.exports = NodeHelper.create({
  start() {
    this.timers = {};
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "TRANSITDATA_START") return;
    const { id, config } = payload;
    clearInterval(this.timers[id]);
    const run = () => this.fetchDepartures(id, config);
    run();
    this.timers[id] = setInterval(run, Math.max(config.updateInterval, 30) * 1000);
  },

  async fetchDepartures(id, config) {
    const base = (config.baseUrl || DEFAULT_BASE).replace(/\/$/, "");
    const results = [];
    for (const stop of config.stops) {
      const mode = stop.mode || "all";
      const url = `${base}/api/${encodeURIComponent(stop.network)}/${encodeURIComponent(mode)}/departures?station=${encodeURIComponent(stop.station)}`;
      try {
        const res = await fetch(url, { headers: { "X-Api-Key": config.apiKey } });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          results.push({ stop, error: body.error || `HTTP ${res.status}` });
          continue;
        }
        results.push({ stop, departures: body.departures || [], attribution: body.attribution || null });
      } catch (e) {
        results.push({ stop, error: e.message });
      }
    }
    this.sendSocketNotification("TRANSITDATA_RESULT", { id, results });
  },
});
