/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * `dark` must have the same token names as `light`. useColors() picks the
 * palette from the phone's appearance setting.
 */

const colors = {
  light: {
    text: '#172033',
    tint: '#4F46E5',
    background: '#F8FAFC',
    foreground: '#172033',
    card: '#FFFFFF',
    cardForeground: '#172033',
    primary: '#4F46E5',
    primaryContainer: '#3525CD',
    primaryForeground: '#FFFFFF',
    primaryTint: '#EEF2FF',
    secondary: '#EEF2FF',
    secondaryForeground: '#172033',
    muted: '#F1F5F9',
    mutedForeground: '#566279',
    accent: '#EEF2FF',
    accentForeground: '#172033',
    destructive: '#B91C1C',
    destructiveForeground: '#FFFFFF',
    error: '#B91C1C',
    errorBackground: '#FEF2F2',
    success: '#15783B',
    successBackground: '#F0FDF4',
    warning: '#B45309',
    warningBackground: '#FFFBEB',
    onSurfaceVariant: '#464555',
    outlineVariant: '#C7C4D8',
    border: '#E2E8F0',
    input: '#E2E8F0',
    surface: '#FAF9FF',
    surfaceLow: '#F1F3FF',
    surfaceContainer: '#E9EDFF',
    surfaceHigh: '#E1E8FF',
    primaryFixed: '#E2DFFF',
    secondaryFixed: '#EADDFF',
    outline: '#716F81',
    successBg: '#F0FDF4',
    errorBg: '#FEF2F2',
    scrim: '#0F172A',
  },

  // Brand fills become lighter here and carry dark text, so the same token works
  // for a button and for an icon or link on a dark card.
  dark: {
    text: '#E6E9F5',
    tint: '#B9B5FF',
    background: '#0E1120',
    foreground: '#E6E9F5',
    card: '#191D31',
    cardForeground: '#E6E9F5',
    primary: '#B9B5FF',
    primaryContainer: '#C6C2FF',
    primaryForeground: '#17124F',
    primaryTint: '#272A4D',
    secondary: '#272A4D',
    secondaryForeground: '#E6E9F5',
    muted: '#232841',
    mutedForeground: '#A9B1C8',
    accent: '#272A4D',
    accentForeground: '#E6E9F5',
    destructive: '#FF9D96',
    destructiveForeground: '#4A0B08',
    error: '#FF9D96',
    errorBackground: '#3A1A1E',
    success: '#74D99A',
    successBackground: '#12301F',
    warning: '#F5BE5B',
    warningBackground: '#33270F',
    onSurfaceVariant: '#C8CBE0',
    outlineVariant: '#474C6B',
    border: '#333956',
    input: '#333956',
    surface: '#0E1120',
    surfaceLow: '#22273F',
    surfaceContainer: '#2A3050',
    surfaceHigh: '#333A5E',
    primaryFixed: '#2F3160',
    secondaryFixed: '#3A3157',
    outline: '#8D92AD',
    successBg: '#12301F',
    errorBg: '#3A1A1E',
    scrim: '#000000',
  },

  radius: 16,
  cardRadius: 12,
  buttonRadius: 12,
};

export default colors;
