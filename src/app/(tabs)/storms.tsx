import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '../../components/EmptyState';
import { StormCard } from '../../components/StormCard';
import { useStormReports } from '../../hooks/useStormReports';
import { useTheme } from '../../theme/ThemeContext';

/** List of locally persisted storm reports, newest first. */
export default function StormsScreen() {
  const { colors } = useTheme();
  const { reports, loading, reload } = useStormReports();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <StormCard
            report={item}
            onPress={() =>
              router.push({
                pathname: '/storm/[id]',
                params: { id: item.id },
              })
            }
          />
        )}
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              title="No storms documented yet"
              message="When you photograph a storm and save it, it will be stored on this device and listed here."
              actionLabel="Document a storm"
              onAction={() => router.push('/camera')}
            />
          )
        }
      />
      <Pressable
        onPress={() => router.push('/camera')}
        style={[styles.fab, { backgroundColor: colors.accent }]}
      >
        <MaterialCommunityIcons name="camera-plus" size={26} color={colors.onAccent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { padding: 16, flexGrow: 1 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
