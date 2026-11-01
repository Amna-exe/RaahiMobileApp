import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function PrimaryButton({ title, onPress, showArrow = false }: { title: string; onPress: () => void; showArrow?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.82 : 1 }]}
    >
      <Text style={[styles.title, { color: colors.primaryForeground }]}>{title}</Text>
      {showArrow ? <MaterialIcons name="arrow-forward" size={18} color={colors.primaryForeground} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 18 },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
});
