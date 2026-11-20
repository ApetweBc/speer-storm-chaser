import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '../../components/EmptyState';
import { useStormReports } from '../../hooks/useStormReports';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Map of documented storm locations (senior bonus feature).
 *
 * react-native-maps is loaded lazily: if the native module is unavailable
 * (e.g. an Expo Go build without it), the screen degrades to a coordinate
 * list instead of crashing.
 */
export default function MapScreen() {
  const { colors } = useTheme();
  const { reports, reload } = useStormReports();
  const [maps, setMaps] = useState<{
    MapView: React.ComponentType<any>;
    Marker: React.ComponentType<any>;
  } | null>(null);
  const [mapsFailed, setMapsFailed] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  useEffect(() => {
    let active = true;
    import('react-native-maps')
      .then((mod) => {
        if (active) {
          setMaps({
            MapView: mod.default as React.ComponentType<any>,
            Marker: mod.Marker as React.ComponentType<any>,
          });
        }
      })
      .catch(() => {
        if (active) setMapsFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (reports.length === 0) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Nothing on the map yet"
          message="Document a storm and its location will be pinned here."
          actionLabel="Document a storm"
          onAction={() => router.push('/camera')}
        />
      </View>
    );
  }

  if (mapsFailed || !maps) {
    // Fallback: coordinate list when the native map module is unavailable.
    return (
      <View
        style={[
          styles.fill,
          styles.fallback,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.fallbackTitle, { color: colors.text }]}>
          Storm locations
        </Text>
        {reports.map((report) => (
          <Text
            key={report.id}
            style={[styles.fallbackRow, { color: colors.textMuted }]}
          >
            {report.stormType} — {report.latitude.toFixed(4)},{' '}
            {report.longitude.toFixed(4)}
          </Text>
        ))}
        {mapsFailed ? (
          <Text style={[styles.fallbackRow, { color: colors.textMuted }]}>
            (Map view unavailable in this build — showing coordinates.)
          </Text>
        ) : null}
      </View>
    );
  }

  const { MapView, Marker } = maps;
  const first = reports[0];
  return (
    <View style={styles.fill}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: first.latitude,
          longitude: first.longitude,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        }}
      >
        {reports.map((report) => (
          <Marker
            key={report.id}
            coordinate={{
              latitude: report.latitude,
              longitude: report.longitude,
            }}
            title={report.stormType}
            description={new Date(report.capturedAt).toLocaleString()}
            onCalloutPress={() =>
              router.push({
                pathname: '/storm/[id]',
                params: { id: report.id },
              })
            }
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  map: { flex: 1 },
  fallback: { padding: 16, gap: 8 },
  fallbackTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  fallbackRow: { fontSize: 14 },
});
