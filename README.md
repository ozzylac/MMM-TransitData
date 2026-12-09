# MMM-TransitData

A [MagicMirror²](https://magicmirror.builders/) module that shows live public transport departures for 18 networks in Europe and Australia, powered by [TransitData API](https://transitdata-api.ozzylac.workers.dev/docs-en).

**Supported networks:** Norway, Finland, Sweden, Czechia, Germany (trains), London, Vienna, Lisbon, Zagreb, and in France: Montpellier, Toulon, Bordeaux, Rennes, Nantes, Nice, Angers, Toulouse; and Brisbane / Gold Coast / Sunshine Coast in Australia.

Shows line, direction, minutes until departure, delays and cancellations. Several stops in one module.

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/ozzylac/MMM-TransitData.git
```

No dependencies to install (requires Node 18+, which MagicMirror² already needs).

## Get a free API key

1. Sign up at https://transitdata-api.ozzylac.workers.dev/signup
2. Copy your key (`td_...`) from the dashboard.

The free plan includes 1,000 requests a month, enough to try the module. See [Request budget](#request-budget) to pick a refresh rate.

## Find your station id

```bash
curl -H "X-Api-Key: td_YOUR_KEY" \
  "https://transitdata-api.ozzylac.workers.dev/api/no/train/search?q=oslo"
```

Use the `id` of the station you want. Network codes and modes are listed at `/api/countries`.

## Configuration

```js
{
  module: "MMM-TransitData",
  position: "top_right",
  config: {
    apiKey: "td_YOUR_KEY",
    updateInterval: 120,
    stops: [
      { network: "no", mode: "train", station: "NSR:StopPlace:59872", title: "Oslo S" },
      { network: "fr-tbm", mode: "tram", station: "BQUIOR", title: "Quinconces" }
    ]
  }
}
```

| Option | Default | Description |
|---|---|---|
| `apiKey` | `""` | Your TransitData API key (required) |
| `stops` | `[]` | List of `{ network, mode, station, title }`. `mode` can be `train`, `bus`, `tram`, `metro`, `ferry`, a comma-separated list, or `all` |
| `updateInterval` | `60` | Seconds between refreshes (minimum 30) |
| `maxDepartures` | `6` | Departures shown per stop |
| `relativeTimeUnder` | `30` | Show "N min" below this many minutes, clock time above |
| `showPlatform` | `false` | Show the platform column |
| `showCanceled` | `true` | Show canceled departures (struck through) |
| `hideAfterMinutes` | `0` | Hide departures leaving in less than N minutes (time to walk to the stop) |
| `baseUrl` | API URL | Change only if you self-host or use a proxy |

## Request budget

Each stop costs one request per refresh.

| Stops | `updateInterval` | Requests / month (24/7) |
|---|---|---|
| 1 | 120 s | ~21,600 |
| 1 | 3600 s | ~720 |

A mirror running all day at 2-minute refreshes needs the Starter plan ($2.99/month, 25,000 requests). For the free plan, use a long interval or turn the mirror off at night.

## License

MIT. Departure data belongs to each transit operator; attribution is returned by the API.
