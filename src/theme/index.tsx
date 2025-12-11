import React, {createContext, useContext, useMemo, useState} from 'react';
import {ColorSchemeName, useColorScheme} from 'react-native';
import {darkColors, lightColors} from './colors';

type ThemeMode = ColorSchemeName | 'system';

type ThemeValue = {
  colors: typeof darkColors;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeValue>({
  colors: darkColors,
  isDark: true,
  mode: 'dark',
  setMode: () => undefined,
});

export const ThemeProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const systemScheme = useColorScheme();
  // Default to dark mode for Pokémon-themed app
  const [mode, setMode] = useState<ThemeMode>('dark');

  const resolvedScheme = mode === 'system' ? systemScheme : mode;
  const isDark = resolvedScheme === 'dark';

  const colors = useMemo(() => {
    return isDark ? darkColors : lightColors;
  }, [isDark]);

  const value = useMemo(
    () => ({
      colors,
      isDark,
      mode,
      setMode,
    }),
    [colors, isDark, mode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

