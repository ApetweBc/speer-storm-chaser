import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Coordinates, WeatherReport } from '../models/types';

/**
 * Offline cache for the last successful weather fetch. When the network is
 * unavailable the weather screen serves this copy (flagged `fromCache`) so
 * the app still shows the most recent known conditions instead of failing.
 */

const CACHE_KEY = '@storm-chaser/weather-cache/v1';

interface CachedWeather {
  report: WeatherReport;
  coords: Coordinates;
}

export async function saveWeatherCache(
  report: WeatherReport,
  coords: Coordinates,
): Promise<void> {
  const payload: CachedWeather = { report, coords };
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(payload));
}

export async function loadWeatherCache(): Promise<CachedWeather | null> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CachedWeather;
    if (!parsed.report || !parsed.coords) return null;
    return { ...parsed, report: { ...parsed.report, fromCache: true } };
  } catch {
    return null;
  }
}
