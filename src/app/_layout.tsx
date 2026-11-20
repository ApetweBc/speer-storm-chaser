import { Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { ThemeProvider, useTheme } from '../theme/ThemeContext';

/** Header button that pins the opposite color scheme (dark mode bonus). */
export function ThemeToggle() {
  const { colors, scheme, toggleTheme } = useTheme();
  return (
    <Pressable onPress={toggleTheme} hitSlop={8}>
      <MaterialCommunityIcons
        name={scheme === 'dark' ? 'weather-sunny' : 'weather-night'}
        size={22}
        color={colors.accent}
        accessibilityLabel={`Switch to ${scheme === 'dark' ? 'light' : 'dark'} mode`}
      />
    </Pressable>
  );
}

function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="camera"
        options={{ title: 'Photograph storm', headerRight: () => null }}
      />
      <Stack.Screen name="storm-form" options={{ title: 'Document storm' }} />
      <Stack.Screen name="storm/[id]" options={{ title: 'Storm report' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
