// M4-03
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { EXAM_CONFIGS } from '@/src/config/exams';
import { parseCountry,
  questionRepository,
  type QuizQuestion,
} from '@/src/data/questionRepository';
import { saveAttempt } from '@/src/storage/attempts';
import { scoreMock, UNANSWERED, type MockScore } from '@/src/quiz/mockScoring';
import { saveMistakes } from '@/src/storage/mistakes';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

interface MockResult extends MockScore {
  questions: QuizQuestion[];
}

export default function MockResultsScreen() {
  const colors = useColors();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{
    country?: string;
    questionIds?: string;
    answers?: string;
    finishedAt?: string;
  }>();
  const country = parseCountry(params.country);
  const { questionIds: questionIdsValue, answers: answersValue, finishedAt } = params;
  const questionIds = questionIdsValue?.split(',').filter(Boolean) ?? [];
  const answers = answersValue?.split(',').map(Number) ?? [];
  const config = country ? EXAM_CONFIGS[country] : null;
  const validRoute =
    country !== null &&
    !!finishedAt &&
    !Number.isNaN(Date.parse(finishedAt)) &&
    questionIds.length > 0 &&
    questionIds.length === answers.length &&
    answers.every(
      (answer) => Number.isInteger(answer) && (answer === UNANSWERED || (answer >= 0 && answer <= 3)),
    );
  const [result, setResult] = useState<MockResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!validRoute || !country) {
      router.replace('/');
      return;
    }

    let active = true;
    questionRepository
      .getQuestions(country)
      .then((bank) => {
        const questionsById = new Map(bank.map((question) => [question.id, question]));
        const attemptQuestions = questionIds.map((id) => questionsById.get(id));
        if (attemptQuestions.some((question) => !question)) {
          throw new Error('Some questions from this mock test are unavailable.');
        }

        const questions = attemptQuestions as QuizQuestion[];
        if (active) {
          setResult({ questions, ...scoreMock(questions, answers, config!.passMarkPercent) });
          setLoadError(null);
        }
      })
      .catch(() => {
        if (active) setLoadError('The mock result could not be calculated.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [answersValue, country, questionIdsValue, validRoute, config]);

  useEffect(() => {
    if (!result || !country || !finishedAt) return;
    let active = true;
    // Blank answers appear in the review but are not stored as wrong choices.
    const mistakes = result.missed
      .filter(({ selectedIndex }) => selectedIndex !== UNANSWERED)
      .map(({ question, selectedIndex }) => ({
        country,
        questionId: question.id,
        selectedIndex,
        correctIndex: question.correct_index,
        finishedAt,
        type: 'mock' as const,
      }));

    Promise.all([
      saveAttempt({
        country,
        score: result.score,
        total: result.questions.length,
        finishedAt,
        type: 'mock',
        answers: result.answers,
      }),
      saveMistakes(mistakes),
    ])
      .then(() => {
        if (active) {
          setSaved(true);
          setSaveError(null);
        }
      })
      .catch(() => {
        if (active) setSaveError('The mock result could not be saved on this device.');
      });

    return () => {
      active = false;
    };
  }, [country, finishedAt, result]);

  if (!country || !config) return null;

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>Calculating your result…</Text>
      </SafeAreaView>
    );
  }

  if (loadError || !result) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {loadError ?? 'This result is unavailable.'}
        </Text>
        <PrimaryButton title="Back to practice" onPress={() => router.dismissTo('/')} />
      </SafeAreaView>
    );
  }

  const outcomeColor = result.passed ? colors.success : colors.error;
  const outcomeBackground = result.passed ? colors.successBackground : colors.errorBackground;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.resultHeader}>
          <View style={[styles.outcomeIcon, { backgroundColor: outcomeBackground }]}>
            <Feather name={result.passed ? 'check' : 'x'} size={24} color={outcomeColor} />
          </View>
          <Text style={[styles.title, { color: outcomeColor }]}>
            {result.passed ? 'Passed' : 'Not passed'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {EXAM_CONFIGS[country].name}
          </Text>
          <Text style={[styles.score, { color: colors.primary }]}>
            {result.score} / {result.questions.length}
          </Text>
          <Text style={[styles.percentage, { color: colors.foreground }]}>{result.percentage}%</Text>
          <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
            {t('Pass mark: {percent}%', { percent: config.passMarkPercent })}
          </Text>
          <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
            {saved
              ? 'Your mock result has been saved on this device.'
              : saveError
                ? 'Your result could not be saved.'
                : 'Saving your result…'}
          </Text>
          {saveError ? <Text style={[styles.errorText, { color: colors.error }]}>{saveError}</Text> : null}
        </View>

        <View style={styles.breakdownSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Per-topic breakdown</Text>
          <View style={styles.breakdownList}>
            {result.topicResults.map((topicResult) => (
              <View
                key={topicResult.topic}
                style={[styles.topicRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.topicName, { color: colors.foreground }]}>{topicResult.topic}</Text>
                <Text style={[styles.topicScore, { color: colors.mutedForeground }]}>
                  {topicResult.score} / {topicResult.total}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actions}>
          {result.missed.length > 0 ? (
            <PrimaryButton
              title="Review missed questions"
              testID="mock-review-wrong"
              onPress={() =>
                router.push({
                  pathname: '/mock-review',
                  params: {
                    country,
                    questionIds: result.missed.map(({ question }) => question.id).join(','),
                    answers: result.missed.map(({ selectedIndex }) => String(selectedIndex)).join(','),
                  },
                })
              }
            />
          ) : (
            <Text style={[styles.bodyText, { color: colors.success }]}>
              You answered every question correctly.
            </Text>
          )}
          <PrimaryButton
            title="Back to practice"
            variant="secondary"
            testID="mock-result-back"
            onPress={() => router.dismissTo('/')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    gap: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  resultHeader: { alignItems: 'center', gap: 8 },
  outcomeIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  score: {
    fontFamily: 'Inter_700Bold',
    fontSize: 44,
    lineHeight: 54,
    marginTop: 4,
  },
  percentage: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 22,
    lineHeight: 30,
  },
  bodyText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  errorText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  breakdownSection: { gap: 12 },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
  },
  breakdownList: { gap: 8 },
  topicRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topicName: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  topicScore: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },
  actions: { gap: 12 },
});
