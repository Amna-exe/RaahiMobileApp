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
    border: '#E2E8F0',
    input: '#E2E8F0',
  },

  radius: 16,
};

export default colors;
