import { Linking, Pressable, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

interface SourceLineProps {
  label?: string;
  reference: string;
  url?: string;
  /** Says that no qualified person has checked the question against this source. */
  unverified?: boolean;
}

/** A source reference, tappable when it has an https link. */
export function SourceLine({ label = 'Source', reference, url, unverified = false }: SourceLineProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const text = `${t(label)}: ${reference}${unverified ? ` · ${t('Not verified yet')}` : ''}`;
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
