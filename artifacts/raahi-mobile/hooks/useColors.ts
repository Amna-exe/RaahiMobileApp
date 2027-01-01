import { useColorScheme } from 'react-native';
import colors from '@/constants/colors';

/** Design tokens for the phone's current light or dark setting. */
export function useColors() {
  const palette = useColorScheme() === 'dark' ? colors.dark : colors.light;
  return { ...palette, radius: colors.radius };
}
