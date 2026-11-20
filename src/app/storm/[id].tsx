import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { EmptyState } from '../../components/EmptyState';
import type { StormReport } from '../../models/types';
import { stormRepository } from '../../storage/stormRepository';
import { useTheme } from '../../theme/ThemeContext';

/** Full detail for one storm report, with delete. */
export default function StormDetailScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [report, setReport] = useState<StormReport | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (id) {
        const found = await stormRepository.getById(id);
        if (active) setReport(found);
      }
      if (active) setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  if (!report) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <EmptyState
          title="Report not found"
          message="This storm report is no longer on the device."
          actionLabel="Back to my storms"
          onAction={() => router.replace('/storms')}
        />
      </View>
    );
  }

  function confirmDelete() {
    Alert.alert('Delete this report?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void stormRepository.remove(report!.id).then(() => router.back());
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Image source={{ uri: report.photoUri }} style={styles.photo} />
      <Text style={[styles.type, { color: colors.text }]}>
        {report.stormType}
      </Text>
      <Field label="Conditions" value={report.conditions} />
      {report.notes ? <Field label="Notes" value={report.notes} /> : null}
      <Field
        label="Date / time"
        value={new Date(report.capturedAt).toLocaleString()}
      />
      <Field
        label="Coordinates"
        value={`${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}`}
      />
      {report.weatherSnapshot ? (
        <Field
          label="Weather at capture"
          value={`${report.weatherSnapshot.conditionLabel}, ${Math.round(report.weatherSnapshot.temperatureC)}°, wind ${Math.round(report.weatherSnapshot.windSpeedKmh)} km/h`}
        />
      ) : null}
      <Pressable
        onPress={confirmDelete}
        style={[styles.delete, { borderColor: colors.danger }]}
      >
        <Text style={[styles.deleteText, { color: colors.danger }]}>
          Delete report
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
      <Text style={[styles.fieldValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  photo: { width: '100%', height: 280, borderRadius: 12 },
  type: { fontSize: 24, fontWeight: '800' },
  field: { gap: 2 },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  fieldValue: { fontSize: 15, lineHeight: 21 },
  delete: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteText: { fontSize: 15, fontWeight: '700' },
});
