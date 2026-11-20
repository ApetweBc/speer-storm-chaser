import { StyleSheet, Text, View } from 'react-native';

import type { CurrentWeather, ForecastDay } from '../models/types';
import { useTheme } from '../theme/ThemeContext';

function formatDay(dateIso: string): string {
  const date = new Date(`${dateIso}T12:00:00`);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/** Big summary card for current conditions at the device's location. */
export function WeatherCard({
  current,
  placeName,
  fromCache,
}: {
  current: CurrentWeather;
  placeName: string | null;
  fromCache: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.place, { color: colors.textMuted }]}>
        {placeName ?? 'Current location'}
        {fromCache ? ' · saved copy (offline)' : ''}
      </Text>
      <Text style={[styles.temp, { color: colors.text }]}>
        {Math.round(current.temperatureC)}°
      </Text>
      <Text style={[styles.condition, { color: colors.text }]}>
        {current.conditionLabel}
      </Text>
      <Text style={[styles.feels, { color: colors.textMuted }]}>
        Feels like {Math.round(current.apparentTemperatureC)}°
      </Text>
      <View style={styles.metrics}>
        <Metric
          label="Wind"
          value={`${Math.round(current.windSpeedKmh)} km/h`}
        />
        <Metric
          label="Precipitation"
          value={`${current.precipitationMm.toFixed(1)} mm`}
        />
        <Metric label="Humidity" value={`${Math.round(current.humidityPct)}%`} />
      </View>
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

/** Seven-day forecast list (Open-Meteo daily forecast). */
export function ForecastList({ daily }: { daily: ForecastDay[] }) {
  const { colors } = useTheme();
  return (
    <View>
      <Text style={[styles.heading, { color: colors.text }]}>
        7-day forecast
      </Text>
      {daily.map((day) => (
        <View
          key={day.date}
          style={[
            styles.row,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowMain}>
            <Text style={[styles.rowDay, { color: colors.text }]}>
              {formatDay(day.date)}
            </Text>
            <Text style={[styles.rowCond, { color: colors.textMuted }]}>
              {day.conditionLabel}
            </Text>
          </View>
          <Text style={[styles.rowPrecip, { color: colors.textMuted }]}>
            {day.precipitationMm > 0
              ? `${day.precipitationMm.toFixed(1)} mm`
              : '—'}
          </Text>
          <Text style={[styles.rowTemps, { color: colors.text }]}>
            {Math.round(day.tempMinC)}° / {Math.round(day.tempMaxC)}°
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 4,
  },
  place: { fontSize: 14, fontWeight: '600' },
  temp: { fontSize: 64, fontWeight: '200' },
  condition: { fontSize: 20, fontWeight: '600' },
  feels: { fontSize: 14 },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  metric: { gap: 2 },
  metricValue: { fontSize: 16, fontWeight: '700' },
  metricLabel: { fontSize: 12 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 10, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  rowMain: { flex: 1, gap: 2 },
  rowDay: { fontSize: 15, fontWeight: '600' },
  rowCond: { fontSize: 13 },
  rowPrecip: { fontSize: 13, width: 58, textAlign: 'right' },
  rowTemps: { fontSize: 15, fontWeight: '600', width: 74, textAlign: 'right' },
});
