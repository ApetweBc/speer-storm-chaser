import AsyncStorage from '@react-native-async-storage/async-storage';

import type { NewStormReport, StormReport } from '../models/types';

/**
 * Local persistence for storm reports.
 *
 * Reports are stored as a JSON array under a single versioned AsyncStorage
 * key. The repository is the only module that knows the storage layout —
 * screens go through `stormRepository`, which keeps the storage backend
 * swappable (e.g. to SQLite) without touching UI code.
 */

const STORAGE_KEY = '@storm-chaser/reports/v1';

export function createId(now: number = Date.now()): string {
  return `storm-${now}-${Math.floor(Math.random() * 1_000_000)}`;
}

/**
 * Validate user-supplied report fields. Returns a list of human-readable
 * problems; an empty list means the report is valid. Pure and unit-tested.
 */
export function validateStormReport(input: NewStormReport): string[] {
  const errors: string[] = [];
  if (!input.photoUri) errors.push('A photo is required');
  if (!input.stormType) errors.push('A storm type is required');
  if (!input.conditions.trim()) errors.push('Describe the conditions you saw');
  if (
    typeof input.latitude !== 'number' ||
    Number.isNaN(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90
  ) {
    errors.push('Latitude is missing or out of range');
  }
  if (
    typeof input.longitude !== 'number' ||
    Number.isNaN(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    errors.push('Longitude is missing or out of range');
  }
  if (!input.capturedAt || Number.isNaN(Date.parse(input.capturedAt))) {
    errors.push('Capture date/time is missing or invalid');
  }
  return errors;
}

/** Parse the stored JSON payload, tolerating corruption by returning []. */
export function parseStoredReports(raw: string | null): StormReport[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StormReport =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as StormReport).id === 'string',
    );
  } catch {
    return [];
  }
}

class StormRepository {
  async getAll(): Promise<StormReport[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const reports = parseStoredReports(raw);
    // Newest first — the list screen shows the most recent documentation on top.
    return reports.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
  }

  async getById(id: string): Promise<StormReport | null> {
    const reports = await this.getAll();
    return reports.find((report) => report.id === id) ?? null;
  }

  async add(input: NewStormReport): Promise<StormReport> {
    const errors = validateStormReport(input);
    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
    const report: StormReport = { ...input, id: createId() };
    const existing = await this.getAll();
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([report, ...existing]),
    );
    return report;
  }

  async remove(id: string): Promise<void> {
    const existing = await this.getAll();
    const remaining = existing.filter((report) => report.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  }
}

export const stormRepository = new StormRepository();
