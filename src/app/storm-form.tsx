import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { STORM_TYPES, type StormType, type WeatherSnapshot } from '../models/types';
import { queueForSync } from '../services/cloudSync';
import { getCurrentCoords } from '../services/locationService';
import { fetchWeather } from '../services/weatherService';
import { stormRepository } from '../storage/stormRepository';
import { useTheme } from '../theme/ThemeContext';

/**
 * Storm documentation form. The photo URI arrives from the camera screen;
 * location and a weather snapshot are captured automatically (best effort)
 * so the saved report carries the full metadata the brief requires:
 * conditions, coordinates, date/time, notes, and storm classification.
 */
export default function StormFormScreen() {
  const { colors } = useTheme();
  const { photoUri } = useLocalSearchParams<{ photoUri: string }>();

  const [stormType, setStormType] = useState<StormType>('Thunderstorm');
  const [conditions, setConditions] = useState('');
  const [notes, setNotes] = useState('');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [coordsError, setCoordsError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<WeatherSnapshot | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const location = await getCurrentCoords();
      if (!active) return;
      if (location.status !== 'granted') {
        setCoordsError(
          'Location is required to tag a storm report. Allow location access and reopen this form.',
        );
        return;
      }
      setCoords(location.coords);
      // Best-effort weather snapshot to attach to the report.
      try {
        const weather = await fetchWeather(
          location.coords.latitude,
          location.coords.longitude,
        );
        if (!active) return;
        setSnapshot({
          temperatureC: weather.current.temperatureC,
          windSpeedKmh: weather.current.windSpeedKmh,
          conditionLabel: weather.current.conditionLabel,
        });
        setConditions((prev) =>
          prev ? prev : weather.current.conditionLabel,
        );
      } catch {
        // Snapshot is optional — the form still works without it.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    if (!photoUri || !coords || saving) return;
    setSaving(true);
    setError(null);
    try {
      const report = await stormRepository.add({
        photoUri,
        stormType,
        conditions: conditions.trim(),
        notes: notes.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
        capturedAt: new Date().toISOString(),
        weatherSnapshot: snapshot,
      });
      // Cloud integration point: queue for upload when a backend exists.
      await queueForSync(report);
      router.replace('/storms');
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Could not save',
      );
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      color: colors.text,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} />
      ) : null}

      <Text style={[styles.label, { color: colors.text }]}>Storm type</Text>
      <View style={styles.chips}>
        {STORM_TYPES.map((type) => {
          const selected = type === stormType;
          return (
            <Pressable
              key={type}
              onPress={() => setStormType(type)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.accent : colors.surface,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: selected ? colors.onAccent : colors.text,
                  fontWeight: '600',
                  fontSize: 13,
                }}
              >
                {type}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.label, { color: colors.text }]}>
        Conditions observed
      </Text>
      <TextInput
        style={inputStyle}
        value={conditions}
        onChangeText={setConditions}
        placeholder="e.g. Pea-sized hail, strong gusts, rotating clouds"
        placeholderTextColor={colors.textMuted}
      />

      <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
      <TextInput
        style={[inputStyle, styles.notes]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Anything else worth recording about this storm"
        placeholderTextColor={colors.textMuted}
        multiline
      />

      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {coords
          ? `Location: ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
          : (coordsError ?? 'Reading location…')}
      </Text>
      {snapshot ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          Weather now: {snapshot.conditionLabel},{' '}
          {Math.round(snapshot.temperatureC)}°, wind{' '}
          {Math.round(snapshot.windSpeedKmh)} km/h
        </Text>
      ) : null}
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        Date/time: {new Date().toLocaleString()}
      </Text>

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <Pressable
        onPress={() => void save()}
        disabled={!coords || saving}
        style={[
          styles.save,
          {
            backgroundColor: colors.accent,
            opacity: !coords || saving ? 0.5 : 1,
          },
        ]}
      >
        <Text style={[styles.saveText, { color: colors.onAccent }]}>
          {saving ? 'Saving…' : 'Save storm report'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  photo: { width: '100%', height: 240, borderRadius: 12 },
  label: { fontSize: 15, fontWeight: '700', marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
  },
  notes: { minHeight: 76, textAlignVertical: 'top' },
  meta: { fontSize: 13 },
  error: { fontSize: 14, fontWeight: '600' },
  save: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: { fontSize: 16, fontWeight: '700' },
});
