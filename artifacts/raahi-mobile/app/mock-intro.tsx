// M4-01
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { Card } from '@/src/components/ui/Card';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { SourceLine } from '@/src/components/ui/SourceLine';
import { EXAM_CONFIGS, passTarget } from '@/src/config/exams';
import { parseCountry, questionRepository } from '@/src/data/questionRepository';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

export default function MockIntroScreen() {
  const colors = useColors();
  const { t } = useTranslation();
  const country = parseCountry(useLocalSearchParams<{ country?: string }>().country);

  if (!country) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Choose a country before starting a mock test.
        </Text>
        <PrimaryButton title="Go to Practice" onPress={() => router.replace('/practice')} />
      </SafeAreaView>
    );
  }

  const config = EXAM_CONFIGS[country];
  const available = questionRepository.getQuestionCount(country);
  const questionCount = Math.min(config.totalQuestions, available);
  const facts = [
    ['Questions', String(questionCount)],
    ['Time', config.minutes === null ? 'No time limit' : t('{minutes} minutes', { minutes: config.minutes })],
    [
      'To pass',
      t('{count} correct ({percent}%)', {
        count: passTarget(config, questionCount),
        percent: config.passMarkPercent,
      }),
    ],
  ];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <ScreenHeader title="Mock test" />
        <View style={styles.sections}>
          <Card>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>{config.name}</Text>
            {facts.map(([label, value]) => (
              <View key={label} style={styles.fact}>
                <Text style={[styles.body, { color: colors.mutedForeground }]}>{label}</Text>
                <Text style={[styles.value, { color: colors.foreground }]}>{value}</Text>
              </View>
            ))}
            <SourceLine reference={config.sourceRef} url={config.sourceUrl} />
          </Card>
          {questionCount < config.totalQuestions ? (
            <View
              style={[
                styles.notice,
                { backgroundColor: colors.warningBackground, borderColor: colors.warning },
              ]}
            >
              <Text style={[styles.body, { color: colors.foreground }]}>
                {t(
                  'This mock is shorter than the full {total} questions because Raahi has {available} for this test so far.',
                  {
                    total: config.totalQuestions,
                    available,
                  },
                )}
              </Text>
            </View>
          ) : null}
          <Card>
            <Text style={[styles.body, { color: colors.foreground }]}>
              You will not see right or wrong answers until you submit. You can flag questions and change
              answers before then.
            </Text>
            <Text style={[styles.body, styles.note, { color: colors.mutedForeground }]}>
              {`${t(config.note)} ${t('Questions are study drafts and have not been verified.')}`}
            </Text>
          </Card>
          <PrimaryButton
            title="Start mock test"
            onPress={() => router.replace({ pathname: '/mock', params: { country } })}
            showArrow
          />
        </View>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  sections: { gap: 16 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26, marginBottom: 8 },
  fact: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  value: { flexShrink: 1, fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  note: { marginTop: 12 },
  notice: { borderWidth: 1, borderRadius: 12, padding: 14 },
});
