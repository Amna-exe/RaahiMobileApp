import { Linking, Pressable, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

/** A source reference, tappable when it has an https link. */
export function SourceLine({ label = 'Source', reference, url }: { label?: string; reference: string; url?: string }) {
  const colors = useColors();
  const { t } = useTranslation();
  const text = `${t(label)}: ${reference}`;
  if (!url?.startsWith('https://')) {
    return <Text style={[styles.text, { color: colors.mutedForeground }]}>{text}</Text>;
  }
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={text}
      onPress={() => void Linking.openURL(url).catch(() => undefined)}
    >
      <Text style={[styles.text, { color: colors.primary }]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { marginTop: 8, fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
