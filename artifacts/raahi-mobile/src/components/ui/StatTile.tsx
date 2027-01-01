import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';

export function StatTile({
  value,
  label,
  suffix,
}: {
  value: number;
  label: string;
  suffix?: ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={[styles.tile, { backgroundColor: colors.surfaceLow }]}>
      <Text style={[styles.value, { color: colors.foreground }]}>
        {Number(value) || 0}
        {suffix}
      </Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, minHeight: 80, alignItems: 'center', justifyContent: 'center', borderRadius: 12, padding: 12, gap: 4 },
  value: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 28 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 16, textAlign: 'center' },
});
