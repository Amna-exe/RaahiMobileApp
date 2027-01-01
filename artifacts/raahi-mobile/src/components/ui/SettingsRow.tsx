import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';
import { DirectionalIcon } from '@/src/components/ui/DirectionalIcon';
import { useTranslation } from '@/hooks/useTranslation';

export function SettingsRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  value?: string;
  onPress: () => void;
}) {
  const colors = useColors();
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${t(label)}, ${t(value)}` : t(label)}
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <MaterialIcons name={icon} size={22} color={colors.primaryContainer} />
      <View style={styles.copy}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        {value ? <Text style={[styles.value, { color: colors.mutedForeground }]}>{value}</Text> : null}
      </View>
      <DirectionalIcon name="chevron-right" size={24} color={colors.mutedForeground} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {paddingVertical: 8, 
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  copy: { flex: 1, gap: 2 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  value: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
});
