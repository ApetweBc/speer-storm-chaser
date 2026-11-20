import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';

/** Pulsing placeholder block shown while content loads (skeleton screen). */
export function SkeletonBlock({
  height,
  width = '100%',
  radius = 8,
}: {
  height: number;
  width?: number | `${number}%`;
  radius?: number;
}) {
  const { colors } = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.block,
        {
          height,
          width,
          borderRadius: radius,
          backgroundColor: colors.skeleton,
          opacity,
        },
      ]}
    />
  );
}

/** Skeleton layout that mirrors the weather screen while data loads. */
export function WeatherSkeleton() {
  return (
    <View style={styles.container}>
      <SkeletonBlock height={28} width="55%" />
      <SkeletonBlock height={180} radius={16} />
      <SkeletonBlock height={22} width="40%" />
      <SkeletonBlock height={64} radius={12} />
      <SkeletonBlock height={64} radius={12} />
      <SkeletonBlock height={64} radius={12} />
    </View>
  );
}

const styles = StyleSheet.create({
  block: {},
  container: { gap: 14, padding: 16 },
});
