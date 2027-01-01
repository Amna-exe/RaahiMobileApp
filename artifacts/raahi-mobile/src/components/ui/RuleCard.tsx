import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { COUNTRY_LABELS } from '@/src/data/questionRepository';
import type { Rule } from '@/src/data/ruleRepository';
import type { AppLanguage } from '@/src/storage/settings';
import { Card } from './Card';
import { Chip } from './Chip';
import { SourceLine } from './SourceLine';

function checkedLabel(date: string): string {
  return `Checked against the official page on ${new Date(`${date}T12:00:00`).toLocaleDateString()}`;
}

/** Compares Pakistani practice with the local rule, each with its own status. */
export function RuleCard({ rule, language }: { rule: Rule; language: AppLanguage }) {
  const colors = useColors();
  const urdu = language === 'ur';

  function section(label: string, text: string) {
    return (
      <>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.text, urdu && styles.urdu, { color: colors.foreground }]}>{text}</Text>
      </>
    );
  }

  return (
    <Card>
      <View style={styles.header}>
        <Chip variant="primaryFixed">{rule.topic}</Chip>
      </View>

      {section(urdu ? 'Pakistan · پاکستان' : 'Pakistan', urdu ? rule.pakistan_ur : rule.pakistan_en)}
      <Text style={[styles.status, { color: colors.mutedForeground }]}>
        General observation, not verified against Pakistani law
      </Text>

      {section(COUNTRY_LABELS[rule.country], urdu ? rule.local_ur : rule.local_en)}
      <SourceLine reference={rule.local_source_ref} url={rule.local_source_url} />
      <Text style={[styles.status, { color: colors.mutedForeground }]}>{checkedLabel(rule.local_checked_on)}</Text>

      {section(urdu ? 'What this means · اس کا مطلب' : 'What this means for you', urdu ? rule.tip_ur : rule.tip_en)}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row' },
  label: { marginTop: 16, fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  text: { marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  urdu: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 18, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl' },
  status: { marginTop: 4, fontFamily: 'Inter_500Medium', fontSize: 12, lineHeight: 17 },
});
