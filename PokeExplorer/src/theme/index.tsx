import React, {createContext, useContext, useMemo, useState} from 'react';
import {ColorSchemeName, useColorScheme} from 'react-native';
import {colors as baseColors} from './colors';

type ThemeMode = ColorSchemeName | 'system';

type ThemeValue = {
  colors: typeof baseColors;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeValue>({
  colors: baseColors,
  isDark: false,
  mode: 'light',
  setMode: () => undefined,
});

export const ThemeProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  const resolvedScheme = mode === 'system' ? systemScheme : mode;
  const isDark = resolvedScheme === 'dark';

  const colors = useMemo(() => {
    if (!isDark) {
      return baseColors;
    }

    return {
      ...baseColors,
      background: '#101828',
      card: '#1D2939',
      text: '#F8FAFC',
      border: '#334155',
    };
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

