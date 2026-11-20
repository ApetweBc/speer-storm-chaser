/**
 * Core data models for Storm Chaser.
 *
 * The app has two domains:
 *  - Weather: current conditions + a daily forecast for the device's location,
 *    fetched from the Open-Meteo API (no API key required).
 *  - Storm reports: user-documented storm observations (photo + metadata)
 *    persisted locally on the device.
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  weatherCode: number;
  /** Human-readable label derived from `weatherCode`, e.g. "Thunderstorm". */
  conditionLabel: string;
  windSpeedKmh: number;
  windDirectionDeg: number;
  /** ISO timestamp returned by the API for the current observation. */
  observedAt: string;
}

export interface ForecastDay {
  /** ISO date, e.g. "2026-11-19". */
  date: string;
  weatherCode: number;
  conditionLabel: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
}

export interface WeatherReport {
  current: CurrentWeather;
  daily: ForecastDay[];
  timezone: string;
  /** Epoch ms when this report was fetched (used for cache freshness). */
  fetchedAt: number;
  /** True when the report came from the local offline cache. */
  fromCache: boolean;
}

/** Storm classifications offered in the documentation form. */
export const STORM_TYPES = [
  'Thunderstorm',
  'Hail',
  'Tornado',
  'Flash Flood',
  'Winter Storm',
  'Hurricane',
  'Dust Storm',
  'Wildfire Smoke',
  'Other',
] as const;

export type StormType = (typeof STORM_TYPES)[number];

/** Optional weather snapshot attached to a storm report at capture time. */
export interface WeatherSnapshot {
  temperatureC: number;
  windSpeedKmh: number;
  conditionLabel: string;
}

/**
 * A single documented storm observation. `capturedAt` is an ISO string so the
 * model serializes cleanly to JSON for local storage.
 */
export interface StormReport {
  id: string;
  /** Local file URI of the captured photo. */
  photoUri: string;
  stormType: StormType;
  /** Free-text observed conditions, e.g. "pea-sized hail, rotating clouds". */
  conditions: string;
  /** Free-text notes/description. */
  notes: string;
  latitude: number;
  longitude: number;
  /** ISO timestamp of when the photo was captured. */
  capturedAt: string;
  weatherSnapshot?: WeatherSnapshot;
}

/** Fields a user supplies when creating a storm report. */
export type NewStormReport = Omit<StormReport, 'id'>;
