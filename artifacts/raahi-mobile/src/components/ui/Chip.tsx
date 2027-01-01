import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';

export type ChipVariant = 'primaryFixed' | 'secondaryFixed' | 'success' | 'error' | 'neutral';

export function Chip({
  children,
  variant = 'neutral',
}: {
  children: ReactNode;
  variant?: ChipVariant;
}) {
  const colors = useColors();
  const palette = {
    primaryFixed: [colors.primaryFixed, colors.primaryContainer],
    secondaryFixed: [colors.secondaryFixed, colors.onSurfaceVariant],
    success: [colors.successBg, colors.success],
    error: [colors.errorBg, colors.error],
    neutral: [colors.surfaceContainer, colors.onSurfaceVariant],
  }[variant];

  return (
    <View style={[styles.chip, { backgroundColor: palette[0] }]}>
      <Text style={[styles.label, { color: palette[1] }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 32, borderRadius: 999, paddingHorizontal: 12, justifyContent: 'center' },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
});
