import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { StormReport } from '../models/types';
import { useTheme } from '../theme/ThemeContext';

/** List row for one documented storm report. */
export function StormCard({
  report,
  onPress,
}: {
  report: StormReport;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const when = new Date(report.capturedAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Image source={{ uri: report.photoUri }} style={styles.thumb} />
      <View style={styles.body}>
        <Text style={[styles.type, { color: colors.text }]}>
          {report.stormType}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.conditions, { color: colors.textMuted }]}
        >
          {report.conditions}
        </Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {when} · {report.latitude.toFixed(3)}, {report.longitude.toFixed(3)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  thumb: { width: 64, height: 64, borderRadius: 8 },
  body: { flex: 1, gap: 3 },
  type: { fontSize: 16, fontWeight: '700' },
  conditions: { fontSize: 13 },
  meta: { fontSize: 12 },
});
