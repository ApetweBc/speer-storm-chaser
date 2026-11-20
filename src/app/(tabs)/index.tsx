import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { EmptyState } from '../../components/EmptyState';
import { WeatherSkeleton } from '../../components/Skeleton';
import { ForecastList, WeatherCard } from '../../components/WeatherCard';
import { useWeather } from '../../hooks/useWeather';
import { useTheme } from '../../theme/ThemeContext';

/**
 * Weather tab: current conditions + 7-day forecast for the device's current
 * location (Open-Meteo). Covers the brief's states:
 *  - loading → skeleton screen
 *  - pull-to-refresh → refetch
 *  - no data retrievable → "Not found" view with retry
 *  - location permission denied → explanation view
 *  - offline with a previous fetch → saved copy, flagged on the card
 */
export default function WeatherScreen() {
  const { colors } = useTheme();
  const { state, refreshing, refresh, retry } = useWeather();

  if (state.status === 'loading') {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <WeatherSkeleton />
      </View>
    );
  }

  if (state.status === 'permission-denied') {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Location permission needed"
          message="Storm Chaser shows weather for where you are. Allow location access in your device settings, then try again."
          actionLabel="Try again"
          onAction={retry}
        />
      </View>
    );
  }

  if (state.status === 'error') {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Weather not found"
          message={`We couldn't retrieve weather for your location. ${state.message}`}
          actionLabel="Retry"
          onAction={retry}
        />
      </View>
    );
  }

  const { report, placeName } = state;
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
    >
      <WeatherCard
        current={report.current}
        placeName={placeName}
        fromCache={report.fromCache}
      />
      <Pressable
        onPress={() => router.push('/camera')}
        style={[styles.cta, { backgroundColor: colors.accent }]}
      >
        <MaterialCommunityIcons name="camera-plus" size={20} color={colors.onAccent} />
        <Text style={[styles.ctaText, { color: colors.onAccent }]}>Document a storm</Text>
      </Pressable>
      <ForecastList daily={report.daily} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 16, gap: 16 },
  cta: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontSize: 16, fontWeight: '700' },
});
