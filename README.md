# Storm Chaser — Speer Technologies Mobile Assessment

**Candidate:** Francis Antobre
**Assessment:** Mobile — React Native (Senior React Native Developer)
**Stack:** React Native + Expo (SDK 58) + TypeScript

A storm-documentation app: it shows the current weather for the device's
location and lets the user photograph storms and save them — with full
metadata — locally on the device.

## Features

### Required
- **Weather view** — current conditions for the device's current location
  from the [Open-Meteo API](https://open-meteo.com) (free, no API key):
  temperature, feels-like, wind speed, precipitation, humidity, and a
  plain-language condition label. A **"Weather not found"** view with retry
  is shown when data cannot be retrieved, and a dedicated view explains a
  denied location permission.
- **Storm documentation** — capture a photo with the device camera, then
  save it with metadata: weather conditions observed, location coordinates
  (captured automatically), date/time, notes, and a storm
  type/classification (thunderstorm, hail, tornado, flash flood, and more).
  A snapshot of the live weather at capture time is attached to the report.
- **Data persistence** — all storm reports are stored locally on the device
  (AsyncStorage) behind a repository class with typed data models, input
  validation, and corruption-tolerant reads.
- **Navigation** — Expo Router: bottom tabs (Weather / My Storms / Storm
  Map) plus a stack for camera capture, the documentation form, and report
  detail.

### Senior-level additions
- **Forecast integration** — 7-day forecast (Open-Meteo daily) on the
  weather tab.
- **Map of storm locations** — every documented storm pinned on a map;
  degrades gracefully to a coordinate list if the native maps module is
  unavailable in the running build.
- **Offline support** — the last successful weather fetch is cached and
  served (flagged "saved copy") when the network is unavailable; storm
  reports are local-first by design.
- **Dark mode** — follows the system scheme, with a header toggle to pin
  light or dark.
- **Skeleton screens** — pulsing placeholders mirror the weather layout
  while data loads.
- **Pull to refresh** — on the weather tab.
- **Cloud integration (code only)** — `src/services/cloudSync.ts` defines
  the sync contract and a local pending-upload queue; no endpoints or keys
  are included, per the brief.

## Architecture

MVVM-flavoured layering; each layer is independently testable:

```
src/
  app/          Expo Router routes (screens only)
    (tabs)/     Weather, My Storms, Storm Map
    camera.tsx  Camera capture
    storm-form.tsx  Documentation form
    storm/[id].tsx  Report detail
  components/   Reusable UI (WeatherCard, ForecastList, StormCard,
                EmptyState, Skeleton)
  hooks/        View-models (useWeather, useStormReports) — own the
                loading/error/data state machines
  services/     weatherService (Open-Meteo + pure response parsing),
                locationService (expo-location wrapper), cloudSync (stub)
  storage/      stormRepository (AsyncStorage CRUD + validation),
                weatherCache (offline cache)
  models/       TypeScript types (WeatherReport, StormReport, ...)
  theme/        ThemeContext — light/dark palettes
__tests__/      Jest unit tests
```

## Running it

```bash
npm install
npx expo start        # scan the QR code with Expo Go, or press i / a
```

No environment variables or API keys are needed.

## Tests

```bash
npm test              # jest — 12 tests
npm run typecheck     # tsc --noEmit
```

Tests cover the Open-Meteo response parser and weather-code labels, storm
report validation, stored-data parsing, and the repository's
add/read/remove round-trip against the AsyncStorage jest mock.

## Implementation decisions

- **Expo over bare React Native** — fastest reliable path to camera,
  location, and maps in a single codebase; runs in Expo Go for review.
- **Open-Meteo** — the brief's suggested API; keyless, so the repo runs
  anywhere with zero setup.
- **Repository pattern over direct storage calls** — screens never touch
  AsyncStorage; the backend can move to SQLite later without UI changes.
- **Pure parsing/validation functions** — the network and storage edges are
  thin; the logic that matters is unit-tested without mocks of the network.
- **Graceful degradation everywhere** — denied permissions, offline,
  missing native modules, and corrupt storage each land on a designed
  state instead of a crash.

See `AI_DISCLOSURE.md` for the AI-tools disclosure and `TIMELOG.md` for the
time log.
