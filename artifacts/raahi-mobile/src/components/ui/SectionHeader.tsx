import { StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from './Text';

export function SectionHeader({ title }: { title: string }) {
  const colors = useColors();
  return (
    <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 20, lineHeight: 28 },
});
