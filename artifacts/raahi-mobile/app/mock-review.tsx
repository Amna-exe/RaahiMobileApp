// M4-04
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LanguageToggle, type Language } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { SourceLine } from '@/src/components/ui/SourceLine';
import {
  COUNTRY_LABELS,
  parseCountry,
  questionRepository,
  type QuizQuestion,
} from '@/src/data/questionRepository';
import { UNANSWERED } from '@/src/quiz/mockScoring';
import { loadSettings } from '@/src/storage/settings';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { Text } from '@/src/components/ui/Text';
import { DirectionalIcon } from '@/src/components/ui/DirectionalIcon';
import { useTranslation } from '@/hooks/useTranslation';

interface ReviewedWrongAnswer {
  question: QuizQuestion;
  selectedIndex: number;
}

export default function MockReviewScreen() {
  const colors = useColors();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{
    country?: string;
    questionIds?: string;
    answers?: string;
  }>();
  const country = parseCountry(params.country);
  const { questionIds: questionIdsValue, answers: answersValue } = params;
  const questionIds = questionIdsValue?.split(',').filter(Boolean) ?? [];
  const answers = answersValue?.split(',').map(Number) ?? [];
  const [language, setLanguage] = useState<Language>('en');
  const [wrongAnswers, setWrongAnswers] = useState<ReviewedWrongAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  useEffect(() => {
    loadSettings()
      .then((settings) => setLanguage(settings.language))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!country || questionIds.length === 0 || questionIds.length !== answers.length) {
      router.replace('/');
      return;
    }

    let active = true;
    questionRepository
      .getQuestions(country)
      .then((bank) => {
        const questionsById = new Map(bank.map((question) => [question.id, question]));
        const reviewed = questionIds.flatMap((id, index) => {
          const question = questionsById.get(id);
          if (!question) return [];
          const selectedIndex = answers[index] ?? UNANSWERED;
          if (
            !Number.isInteger(selectedIndex) ||
            selectedIndex < UNANSWERED ||
            selectedIndex > 3 ||
            selectedIndex === question.correct_index
          ) {
            return [];
          }
          return [{ question, selectedIndex }];
        });

        if (active) {
          setWrongAnswers(reviewed);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (active) setLoadError('Missed questions could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [answersValue, country, questionIdsValue]);

  if (!country) return null;

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.supportingText, { color: colors.mutedForeground }]}>
          Loading missed questions…
        </Text>
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>{loadError}</Text>
        <PrimaryButton title="Back to result" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const isUrdu = language === 'ur';

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.appBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Back to result')}
            testID="mock-wrong-back"
            onPress={() => router.back()}
            style={[styles.iconButton, { backgroundColor: colors.card }]}
          >
            <DirectionalIcon name="arrow-back" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Review missed questions</Text>
          <LanguageToggle language={language} onChange={setLanguage} />
        </View>

        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{COUNTRY_LABELS[country]}</Text>

        {wrongAnswers.length === 0 ? (
          <Text style={[styles.supportingText, { color: colors.mutedForeground }]}>
            No missed questions to review.
          </Text>
        ) : (
          <View style={styles.questionList}>
            {wrongAnswers.map(({ question, selectedIndex }, index) => (
              <View
                key={question.id}
                style={[styles.questionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.questionNumber, { color: colors.mutedForeground }]}>
                  {t('Question {number}', { number: index + 1 })}
                </Text>
                <Text style={[styles.questionText, { color: colors.foreground }, isUrdu && styles.urduText]}>
                  {isUrdu ? question.text_ur : question.text_en}
                </Text>
                <View style={[styles.answerBox, { backgroundColor: colors.errorBackground }]}>
                  <Text style={[styles.answerLabel, { color: colors.error }]}>Your answer</Text>
                  <Text style={[styles.answerText, { color: colors.foreground }, isUrdu && styles.urduText]}>
                    {selectedIndex === UNANSWERED
                      ? 'Not answered'
                      : (isUrdu ? question.options_ur : question.options_en)[selectedIndex]}
                  </Text>
                </View>
                <View style={[styles.answerBox, { backgroundColor: colors.successBackground }]}>
                  <Text style={[styles.answerLabel, { color: colors.success }]}>Correct answer</Text>
                  <Text style={[styles.answerText, { color: colors.foreground }, isUrdu && styles.urduText]}>
                    {(isUrdu ? question.options_ur : question.options_en)[question.correct_index]}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.explanationText,
                    { color: colors.mutedForeground },
                    isUrdu && styles.urduText,
                  ]}
                >
                  {isUrdu ? question.explanation_ur : question.explanation_en}
                </Text>
                <SourceLine
                reference={question.source_ref}
                url={question.source_url}
                unverified={question.review_status !== 'verified'}
              />
              </View>
            ))}
          </View>
        )}

        <PrimaryButton
          title="Back to result"
          testID="mock-review-back-to-result"
          onPress={() => router.back()}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  title: {
    flex: 1,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  questionList: { gap: 14 },
  questionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  questionNumber: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 16,
  },
  questionText: { textAlign: 'left',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  urduText: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 18,
    lineHeight: 36,
    textAlign: 'right',
  },
  answerBox: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  answerLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
  answerText: { textAlign: 'left',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  explanationText: { textAlign: 'left',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  supportingText: {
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
});
