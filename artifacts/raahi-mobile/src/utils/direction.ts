import { Platform, type ViewStyle } from 'react-native';

/** Sets the layout direction of a screen root, so changing language needs no restart. */
export function directionStyle(rtl: boolean): ViewStyle {
  return { direction: rtl ? 'rtl' : 'ltr' };
}

/** The browser preview reads the direction from an attribute instead. */
export function directionProps(rtl: boolean): object {
  return Platform.OS === 'web' ? { dir: rtl ? 'rtl' : 'ltr' } : {};
}
