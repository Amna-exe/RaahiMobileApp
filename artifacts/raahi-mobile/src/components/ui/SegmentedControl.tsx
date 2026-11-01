import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  labels?: Partial<Record<T, ReactNode>>;
}) {
  const colors = useColors();
  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceContainer }]}>
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="tab"
          accessibilityState={{ selected: option === value }}
          onPress={() => onChange(option)}
          style={[styles.option, option === value && { backgroundColor: colors.card }]}
        >
          <Text style={[styles.label, { color: option === value ? colors.primaryContainer : colors.onSurfaceVariant }]}>
            {labels?.[option] ?? option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, flexDirection: 'row', borderRadius: 999, padding: 4 },
  option: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 12 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
});
