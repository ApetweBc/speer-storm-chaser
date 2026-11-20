import * as Location from 'expo-location';

import type { Coordinates } from '../models/types';

/**
 * Thin wrapper over expo-location so screens and hooks never talk to the
 * native module directly. Foreground permission only — the app never tracks
 * location in the background.
 */

export type LocationResult =
  | { status: 'granted'; coords: Coordinates }
  | { status: 'denied' }
  | { status: 'unavailable'; message: string };

export async function getCurrentCoords(): Promise<LocationResult> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    return { status: 'denied' };
  }
  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      status: 'granted',
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
    };
  } catch (error) {
    return {
      status: 'unavailable',
      message:
        error instanceof Error ? error.message : 'Location could not be read',
    };
  }
}

/** Best-effort "City, Region" label for coordinates; null when unavailable. */
export async function getPlaceName(
  coords: Coordinates,
): Promise<string | null> {
  try {
    const results = await Location.reverseGeocodeAsync(coords);
    const first = results[0];
    if (!first) return null;
    const city = first.city ?? first.subregion ?? first.district;
    const region = first.region;
    if (city && region) return `${city}, ${region}`;
    return city ?? region ?? null;
  } catch {
    return null;
  }
}
