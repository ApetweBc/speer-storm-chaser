import AsyncStorage from '@react-native-async-storage/async-storage';

import type { NewStormReport } from '../src/models/types';
import {
  parseStoredReports,
  stormRepository,
  validateStormReport,
} from '../src/storage/stormRepository';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const VALID: NewStormReport = {
  photoUri: 'file:///tmp/storm.jpg',
  stormType: 'Hail',
  conditions: 'Pea-sized hail',
  notes: 'Lasted about ten minutes',
  latitude: 51.05,
  longitude: -114.07,
  capturedAt: '2026-11-19T16:00:00.000Z',
};

describe('validateStormReport', () => {
  it('accepts a complete report', () => {
    expect(validateStormReport(VALID)).toEqual([]);
  });

  it('flags a missing photo and blank conditions', () => {
    const errors = validateStormReport({
      ...VALID,
      photoUri: '',
      conditions: '   ',
    });
    expect(errors).toContain('A photo is required');
    expect(errors).toContain('Describe the conditions you saw');
  });

  it('flags out-of-range coordinates and a bad date', () => {
    const errors = validateStormReport({
      ...VALID,
      latitude: 123,
      longitude: -999,
      capturedAt: 'not-a-date',
    });
    expect(errors.some((e) => e.includes('Latitude'))).toBe(true);
    expect(errors.some((e) => e.includes('Longitude'))).toBe(true);
    expect(errors.some((e) => e.includes('date/time'))).toBe(true);
  });
});

describe('parseStoredReports', () => {
  it('returns an empty list for empty or corrupt storage', () => {
    expect(parseStoredReports(null)).toEqual([]);
    expect(parseStoredReports('{broken json')).toEqual([]);
    expect(parseStoredReports('{"not":"an array"}')).toEqual([]);
  });

  it('drops malformed entries but keeps valid ones', () => {
    const raw = JSON.stringify([{ id: 'a' }, { nope: true }, null]);
    const parsed = parseStoredReports(raw);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe('a');
  });
});

describe('stormRepository (AsyncStorage-backed)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('adds, reads back, and removes reports, newest first', async () => {
    const first = await stormRepository.add(VALID);
    const second = await stormRepository.add({
      ...VALID,
      stormType: 'Tornado',
      capturedAt: '2026-11-19T17:30:00.000Z',
    });

    const all = await stormRepository.getAll();
    expect(all.map((r) => r.id)).toEqual([second.id, first.id]);
    expect((await stormRepository.getById(first.id))?.stormType).toBe('Hail');

    await stormRepository.remove(first.id);
    const remaining = await stormRepository.getAll();
    expect(remaining.map((r) => r.id)).toEqual([second.id]);
  });

  it('rejects invalid reports instead of storing them', async () => {
    await expect(
      stormRepository.add({ ...VALID, photoUri: '' }),
    ).rejects.toThrow('A photo is required');
    expect(await stormRepository.getAll()).toEqual([]);
  });
});
