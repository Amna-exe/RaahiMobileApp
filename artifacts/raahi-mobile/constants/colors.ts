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
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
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
    mutedForeground: '#64748B',
    accent: '#EEF2FF',
    accentForeground: '#172033',
    destructive: '#DC2626',
    destructiveForeground: '#FFFFFF',
    error: '#DC2626',
    errorBackground: '#FEF2F2',
    success: '#16A34A',
    successBackground: '#F0FDF4',
    warning: '#F59E0B',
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
    outline: '#777587',
    successBg: '#F0FDF4',
    errorBg: '#FEF2F2',
  },

  radius: 16,
  cardRadius: 12,
  buttonRadius: 12,
};

export default colors;
