import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { CountryCode } from '@/src/data/questionRepository';
import { getProgressStats, getReadiness, type TopicProgress } from '@/src/data/progressStats';
import type { ExamAttempt } from '@/src/storage/attempts';
import { Card } from './Card';
import { Chip } from './Chip';
import { ProgressRing } from './ProgressRing';
import { StatTile } from './StatTile';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

const CHIP_VARIANT = { LOW: 'neutral', MEDIUM: 'primaryFixed', HIGH: 'success' } as const;

/** The same readiness estimate on Home and Progress. */
export function ReadinessCard({
  attempts,
  country,
  topics,
}: {
  attempts: ExamAttempt[];
  country: CountryCode | null;
  topics: TopicProgress[];
}) {
  const colors = useColors();
  const { t } = useTranslation();
  const stats = getProgressStats(attempts, country);
  const readiness = getReadiness(attempts, country, topics);

  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.icon, { backgroundColor: colors.primaryFixed }]}>
            <MaterialIcons name="speed" size={20} color={colors.primaryContainer} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Exam Readiness</Text>
        </View>
        {readiness.recentCount > 0 ? (
          <Chip variant={CHIP_VARIANT[readiness.level]}>{readiness.label}</Chip>
        ) : null}
      </View>
      {readiness.recentCount === 0 ? (
        <Text style={[styles.empty, { color: colors.mutedForeground }]}>
          Take a quiz to see your readiness
        </Text>
      ) : (
        <>
          <View style={styles.row}>
            <View style={styles.copy}>
              <Text testID="readiness-score" style={[styles.value, { color: colors.primaryContainer }]}>
                {readiness.score}%
              </Text>
              <Text style={[styles.description, { color: colors.mutedForeground }]}>
                {t(
                  readiness.recentCount === 1
                    ? 'Based on {accuracy}% accuracy in your last attempt and {covered} of {topics} topics tried. Not a guarantee of passing.'
                    : 'Based on {accuracy}% accuracy in your last {attempts} attempts and {covered} of {topics} topics tried. Not a guarantee of passing.',
                  {
                    accuracy: readiness.recentAccuracy,
                    attempts: readiness.recentCount,
                    covered: readiness.topicsCovered,
                    topics: readiness.topicCount,
                  },
                )}
              </Text>
            </View>
            <ProgressRing progress={readiness.score / 100} size={96}>
              <Text maxFontSizeMultiplier={1.3} style={[styles.level, { color: colors.primaryContainer }]}>{readiness.level}</Text>
            </ProgressRing>
          </View>
          <View style={styles.stats}>
            <StatTile value={stats.answered} label="Answered" />
            <StatTile value={stats.accuracy} suffix="%" label="Accuracy" />
            <StatTile value={stats.attempts.length} label="Attempts" />
          </View>
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  empty: { marginTop: 16, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  copy: { flex: 1, gap: 8 },
  value: { fontFamily: 'Inter_700Bold', fontSize: 40, lineHeight: 48 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  level: { fontFamily: 'Inter_700Bold', fontSize: 11, lineHeight: 15 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 20 },
});
