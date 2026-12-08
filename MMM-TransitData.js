/* global Module */

Module.register("MMM-TransitData", {
  defaults: {
    apiKey: "",
    baseUrl: "https://transitdata-api.ozzylac.workers.dev",
    stops: [],
    maxDepartures: 6,
    updateInterval: 60,
    showPlatform: false,
    showCanceled: true,
    hideAfterMinutes: 0,
    relativeTimeUnder: 30,
  },

  getStyles() {
    return ["MMM-TransitData.css"];
  },

  start() {
    this.results = null;
    this.error = null;
    if (!this.config.apiKey) {
      this.error = "Missing apiKey. Get a free key at transitdata-api.ozzylac.workers.dev";
      return;
    }
    if (!this.config.stops.length) {
      this.error = "No stops configured.";
      return;
    }
    this.sendSocketNotification("TRANSITDATA_START", { id: this.identifier, config: this.config });
    // Re-render every 30 s so relative times stay accurate between fetches.
    setInterval(() => this.updateDom(), 30 * 1000);
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "TRANSITDATA_RESULT" || payload.id !== this.identifier) return;
    this.results = payload.results;
    this.updateDom(300);
  },

  formatTime(ts) {
    const d = new Date(ts * 1000);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  },

  el(tag, className, text) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  },

  getDom() {
    const wrapper = this.el("div", "transitdata");
    if (this.error) {
      wrapper.appendChild(this.el("div", "dimmed small", this.error));
      return wrapper;
    }
    if (!this.results) {
      wrapper.appendChild(this.el("div", "dimmed small", "Loading departures…"));
      return wrapper;
    }

    const now = Date.now() / 1000;
    for (const r of this.results) {
      const title = r.stop.title || r.stop.station;
      wrapper.appendChild(this.el("div", "td-title bright small", title));

      if (r.error) {
        wrapper.appendChild(this.el("div", "dimmed xsmall", `Error: ${r.error}`));
        continue;
      }

      const rows = r.departures
        .filter((d) => d.scheduled_ts)
        .filter((d) => this.config.showCanceled || !d.canceled)
        .map((d) => ({ ...d, expected: d.scheduled_ts + (d.delay_seconds || 0) }))
        .filter((d) => d.expected >= now - 60 + this.config.hideAfterMinutes * 60)
        .slice(0, this.config.maxDepartures);

      if (!rows.length) {
        wrapper.appendChild(this.el("div", "dimmed xsmall", "No upcoming departures"));
        continue;
      }

      const table = this.el("table", "small td-table");
      for (const d of rows) {
        const tr = this.el("tr", d.canceled ? "td-canceled" : "");
        tr.appendChild(this.el("td", "td-line bright", d.line || ""));
        tr.appendChild(this.el("td", "td-dir", d.direction || ""));
        if (this.config.showPlatform) tr.appendChild(this.el("td", "td-platform dimmed", d.platform || ""));

        const mins = Math.round((d.expected - now) / 60);
        const timeText = mins <= 0 ? "now" : mins < this.config.relativeTimeUnder ? `${mins} min` : this.formatTime(d.expected);
        const timeCell = this.el("td", "td-time bright", timeText);
        const delayMin = Math.round((d.delay_seconds || 0) / 60);
        if (d.canceled) {
          timeCell.appendChild(this.el("span", "td-delay", " canceled"));
        } else if (delayMin > 0) {
          timeCell.appendChild(this.el("span", "td-delay", ` +${delayMin}`));
        }
        tr.appendChild(timeCell);
        table.appendChild(tr);
      }
      wrapper.appendChild(table);
    }
    return wrapper;
  },
});
