import {
  parseOpenMeteoResponse,
  weatherCodeToLabel,
} from '../src/services/weatherService';

describe('weatherCodeToLabel', () => {
  it('maps known WMO codes to labels', () => {
    expect(weatherCodeToLabel(0)).toBe('Clear sky');
    expect(weatherCodeToLabel(61)).toBe('Light rain');
    expect(weatherCodeToLabel(95)).toBe('Thunderstorm');
    expect(weatherCodeToLabel(99)).toBe('Thunderstorm with heavy hail');
  });

  it('falls back to a generic label for unknown codes', () => {
    expect(weatherCodeToLabel(12345)).toBe('Unknown conditions');
  });
});

const FIXTURE = {
  timezone: 'America/Edmonton',
  current: {
    time: '2026-11-19T09:00',
    temperature_2m: -2.4,
    relative_humidity_2m: 81,
    apparent_temperature: -6.1,
    precipitation: 0.4,
    weather_code: 71,
    wind_speed_10m: 22.5,
    wind_direction_10m: 310,
  },
  daily: {
    time: ['2026-11-19', '2026-11-20'],
    weather_code: [71, 3],
    temperature_2m_max: [0.5, 2.0],
    temperature_2m_min: [-5.0, -3.5],
    precipitation_sum: [1.2, 0.0],
  },
};

describe('parseOpenMeteoResponse', () => {
  it('maps the Open-Meteo payload into the app model', () => {
    const report = parseOpenMeteoResponse(FIXTURE, 1234567890);
    expect(report.timezone).toBe('America/Edmonton');
    expect(report.fetchedAt).toBe(1234567890);
    expect(report.fromCache).toBe(false);
    expect(report.current.temperatureC).toBe(-2.4);
    expect(report.current.conditionLabel).toBe('Light snow');
    expect(report.current.windSpeedKmh).toBe(22.5);
    expect(report.daily).toHaveLength(2);
    expect(report.daily[0]).toMatchObject({
      date: '2026-11-19',
      conditionLabel: 'Light snow',
      tempMaxC: 0.5,
      tempMinC: -5.0,
      precipitationMm: 1.2,
    });
    expect(report.daily[1].conditionLabel).toBe('Overcast');
  });

  it('throws when current conditions are missing', () => {
    expect(() => parseOpenMeteoResponse({})).toThrow(
      'missing current conditions',
    );
    expect(() => parseOpenMeteoResponse(null)).toThrow();
    expect(() => parseOpenMeteoResponse('nope')).toThrow();
  });

  it('tolerates a missing daily section', () => {
    const report = parseOpenMeteoResponse({
      timezone: 'UTC',
      current: FIXTURE.current,
    });
    expect(report.daily).toEqual([]);
  });
});
