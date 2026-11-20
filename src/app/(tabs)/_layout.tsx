import { Tabs } from 'expo-router';

import { useTheme } from '../../theme/ThemeContext';
import { ThemeToggle } from '../_layout';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        headerRight: () => <ThemeToggle />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Weather' }} />
      <Tabs.Screen name="storms" options={{ title: 'My Storms' }} />
      <Tabs.Screen name="map" options={{ title: 'Storm Map' }} />
    </Tabs>
  );
}
