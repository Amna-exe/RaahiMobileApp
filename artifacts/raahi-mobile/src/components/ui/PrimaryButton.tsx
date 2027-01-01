import { Pressable, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { DirectionalIcon } from './DirectionalIcon';
import { Text } from './Text';

export function PrimaryButton({
  title,
  onPress,
  showArrow = false,
  variant = 'primary',
  disabled = false,
  testID,
}: {
  title: string;
  onPress: () => void;
  showArrow?: boolean;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  testID?: string;
}) {
  const colors = useColors();
  const primary = variant === 'primary';
  const color = primary ? colors.primaryForeground : colors.foreground;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary
          ? { backgroundColor: colors.primaryContainer, borderColor: colors.primaryContainer }
          : { borderColor: colors.outline },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Text style={[styles.title, { color }]}>{title}</Text>
      {showArrow ? <DirectionalIcon name="arrow-forward" size={18} color={color} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 8 },
  title: { flexShrink: 1, textAlign: 'center', fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
});
