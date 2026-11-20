import type {
  CurrentWeather,
  ForecastDay,
  WeatherReport,
} from '../models/types';

/**
 * Weather service backed by the Open-Meteo forecast API
 * (https://open-meteo.com). Open-Meteo is free and needs no API key, which
 * keeps the app runnable anywhere with zero configuration.
 *
 * The response parsing is split into pure functions (`weatherCodeToLabel`,
 * `parseOpenMeteoResponse`) so it can be unit-tested without any network.
 */

const API_BASE = 'https://api.open-meteo.com/v1/forecast';

/** WMO weather-code → human label mapping (subset used by Open-Meteo). */
const WEATHER_CODE_LABELS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Dense drizzle',
  56: 'Freezing drizzle',
  57: 'Freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light rain showers',
  81: 'Rain showers',
  82: 'Violent rain showers',
  85: 'Snow showers',
  86: 'Snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
};

export function weatherCodeToLabel(code: number): string {
  return WEATHER_CODE_LABELS[code] ?? 'Unknown conditions';
}

/** Raw shape of the Open-Meteo response fields this app requests. */
interface OpenMeteoResponse {
  timezone?: string;
  current?: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
  };
}

/**
 * Convert a raw Open-Meteo response into the app's `WeatherReport` model.
 * Throws when the payload is missing the sections the UI depends on, so the
 * caller can fall back to the offline cache or the "not found" view.
 */
export function parseOpenMeteoResponse(
  json: unknown,
  fetchedAt: number = Date.now(),
): WeatherReport {
  const data = json as OpenMeteoResponse;
  if (!data || typeof data !== 'object' || !data.current) {
    throw new Error('Weather response is missing current conditions');
  }
  const c = data.current;
  const current: CurrentWeather = {
    temperatureC: c.temperature_2m,
    apparentTemperatureC: c.apparent_temperature,
    humidityPct: c.relative_humidity_2m,
    precipitationMm: c.precipitation,
    weatherCode: c.weather_code,
    conditionLabel: weatherCodeToLabel(c.weather_code),
    windSpeedKmh: c.wind_speed_10m,
    windDirectionDeg: c.wind_direction_10m,
    observedAt: c.time,
  };

  const daily: ForecastDay[] = [];
  if (data.daily) {
    const d = data.daily;
    for (let i = 0; i < d.time.length; i++) {
      daily.push({
        date: d.time[i],
        weatherCode: d.weather_code[i],
        conditionLabel: weatherCodeToLabel(d.weather_code[i]),
        tempMaxC: d.temperature_2m_max[i],
        tempMinC: d.temperature_2m_min[i],
        precipitationMm: d.precipitation_sum[i],
      });
    }
  }

  return {
    current,
    daily,
    timezone: data.timezone ?? 'local',
    fetchedAt,
    fromCache: false,
  };
}

export function buildForecastUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
    timezone: 'auto',
    forecast_days: '7',
  });
  return `${API_BASE}?${params.toString()}`;
}

/** Fetch fresh weather for a location. Throws on network/parse failure. */
export async function fetchWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherReport> {
  const response = await fetch(buildForecastUrl(latitude, longitude));
  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }
  const json = (await response.json()) as unknown;
  return parseOpenMeteoResponse(json);
}
