import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type Palette } from './colors';

export function useTheme(): { colors: Palette; isDark: boolean } {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? darkColors : lightColors, isDark };
}
