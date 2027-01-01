import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  labels,
  accessibilityLabels,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  labels?: Partial<Record<T, string>>;
  accessibilityLabels?: Partial<Record<T, string>>;
}) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceContainer }]}>
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="tab"
          accessibilityLabel={accessibilityLabels?.[option]}
          accessibilityState={{ selected: option === value }}
          onPress={() => onChange(option)}
          style={[styles.option, option === value && { backgroundColor: colors.card }]}
        >
          <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color: option === value ? colors.primaryContainer : colors.onSurfaceVariant }]}>
            {labels?.[option] ?? option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, flexDirection: 'row', borderRadius: 999, padding: 4 },
  option: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 14 },
  label: { textAlign: 'center', fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
});
