import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

/**
 * Theme support with light/dark palettes. The app follows the system scheme
 * by default; the header toggle pins an explicit mode. All screens read
 * colors from `useTheme()` — no hard-coded colors in components.
 */

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  onAccent: string;
  danger: string;
  skeleton: string;
}

const LIGHT: ThemeColors = {
  background: '#F4F7FA',
  surface: '#FFFFFF',
  text: '#10222E',
  textMuted: '#5A7184',
  border: '#D9E2EA',
  accent: '#0B6FA4',
  onAccent: '#FFFFFF',
  danger: '#C0392B',
  skeleton: '#DFE7ED',
};

const DARK: ThemeColors = {
  background: '#0C141B',
  surface: '#16222C',
  text: '#EAF2F8',
  textMuted: '#93A9BB',
  border: '#263746',
  accent: '#3FA7DC',
  onAccent: '#08131A',
  danger: '#E57373',
  skeleton: '#22303C',
};

type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextValue {
  colors: ThemeColors;
  scheme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: LIGHT,
  scheme: 'light',
  toggleTheme: () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  const scheme: 'light' | 'dark' =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: scheme === 'dark' ? DARK : LIGHT,
      scheme,
      toggleTheme: () =>
        setMode((prev) => {
          const resolved =
            prev === 'system'
              ? systemScheme === 'dark'
                ? 'dark'
                : 'light'
              : prev;
          return resolved === 'dark' ? 'light' : 'dark';
        }),
    }),
    [scheme, systemScheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
