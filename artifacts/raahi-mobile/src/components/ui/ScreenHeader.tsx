import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useTranslation } from '@/hooks/useTranslation';
import { goBack } from '@/src/utils/navigation';
import { DirectionalIcon } from './DirectionalIcon';
import { Text } from './Text';

/** Back button and title for screens opened on top of the tabs. */
export function ScreenHeader({ title }: { title: string }) {
  const colors = useColors();
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('Go back')} onPress={goBack} style={styles.back}>
        <DirectionalIcon name="arrow-back" size={24} color={colors.foreground} />
      </Pressable>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
});
