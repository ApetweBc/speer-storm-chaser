import { useCallback, useEffect, useRef, useState } from 'react';

import type { Coordinates, WeatherReport } from '../models/types';
import {
  getCurrentCoords,
  getPlaceName,
} from '../services/locationService';
import { fetchWeather } from '../services/weatherService';
import {
  loadWeatherCache,
  saveWeatherCache,
} from '../storage/weatherCache';

/**
 * View-model for the weather screen (MVVM): owns the loading/error/data
 * state machine so the screen itself is purely declarative.
 *
 * Flow: device location → Open-Meteo fetch → success.
 * On fetch failure it falls back to the offline cache; with no cache the
 * state becomes `error`, which the screen renders as the "Not found" view.
 */

export type WeatherState =
  | { status: 'loading' }
  | { status: 'permission-denied' }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      report: WeatherReport;
      coords: Coordinates;
      placeName: string | null;
    };

export function useWeather() {
  const [state, setState] = useState<WeatherState>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) setRefreshing(true);
    try {
      const location = await getCurrentCoords();
      if (location.status === 'denied') {
        if (mounted.current) setState({ status: 'permission-denied' });
        return;
      }
      if (location.status === 'unavailable') {
        throw new Error(location.message);
      }
      const { coords } = location;
      try {
        const report = await fetchWeather(coords.latitude, coords.longitude);
        await saveWeatherCache(report, coords);
        const placeName = await getPlaceName(coords);
        if (mounted.current) {
          setState({ status: 'success', report, coords, placeName });
        }
      } catch (fetchError) {
        // Offline path: serve the last known weather if we have it.
        const cached = await loadWeatherCache();
        if (cached && mounted.current) {
          const placeName = await getPlaceName(cached.coords);
          setState({
            status: 'success',
            report: cached.report,
            coords: cached.coords,
            placeName,
          });
          return;
        }
        throw fetchError;
      }
    } catch (error) {
      if (mounted.current) {
        setState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Weather could not be retrieved',
        });
      }
    } finally {
      if (mounted.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => load(false));
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { state, refreshing, refresh, retry: refresh };
}
