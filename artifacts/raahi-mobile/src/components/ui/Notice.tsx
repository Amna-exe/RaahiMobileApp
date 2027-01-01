import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from './Text';

/** A boxed message. Errors are announced by screen readers as they appear. */
export function Notice({ tone, children }: { tone: 'warning' | 'error'; children: string }) {
  const colors = useColors();
  const error = tone === 'error';
  const accent = error ? colors.error : colors.warning;
  return (
    <View
      accessibilityRole={error ? 'alert' : undefined}
      style={[
        styles.box,
        { backgroundColor: error ? colors.errorBackground : colors.warningBackground, borderColor: accent },
      ]}
    >
      <MaterialIcons name={error ? 'error-outline' : 'info-outline'} size={20} color={accent} />
      <Text style={[styles.text, { color: colors.foreground }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderWidth: 1, borderRadius: 12, padding: 14 },
  text: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
});
