// M0-02, M0-03, M0-04
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import {
  COUNTRY_LABELS,
  questionRepository,
  type CountryCode,
  type QuizQuestion,
} from '@/src/data/questionRepository';

type Language = 'en' | 'ur';

function parseCountry(value: string | string[] | undefined): CountryCode | null {
  if (value === 'UK' || value === 'ON') return value;
  return null;
}

export default function QuizScreen() {
  const colors = useColors();
  const { country: rawCountry, topic: rawTopic } = useLocalSearchParams<{
    country?: string | string[];
    topic?: string | string[];
  }>();
  const country = parseCountry(rawCountry);
  const topic =
    typeof rawTopic === 'string' && rawTopic !== 'All' ? rawTopic : undefined;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!country) {
      router.replace('/');
      return;
    }

    let active = true;
    setLoading(true);
    questionRepository
      .getQuestions(country, topic)
      .then((loadedQuestions) => {
        if (active) {
          setQuestions(loadedQuestions);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError('Questions could not be loaded from this device.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [country, topic]);

  const question = questions[questionIndex];
  const answered = selectedAnswer !== null;
  const isUrdu = language === 'ur';

  function chooseAnswer(index: number) {
    if (answered || !question) return;
    setSelectedAnswer(index);
    if (index === question.correct_index) {
      setScore((currentScore) => currentScore + 1);
    }
  }

  function continueQuiz() {
    if (!country || !answered) return;

    if (questionIndex === questions.length - 1) {
      router.push({
        pathname: '/summary',
        params: {
          country,
          score: String(score),
          total: String(questions.length),
        },
      });
      return;
    }

    setQuestionIndex((currentIndex) => currentIndex + 1);
    setSelectedAnswer(null);
  }

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Loading questions…
        </Text>
      </SafeAreaView>
    );
  }

  if (loadError || !question || !country) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: colors.background }]}
      >
        <Text style={[styles.errorTitle, { color: colors.error }]}>
          {loadError ?? 'This quiz is not available.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          testID="quiz-error-back"
          onPress={() => router.replace('/')}
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.primaryButtonText}>Back to start</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const questionText = isUrdu ? question.text_ur : question.text_en;
  const options = isUrdu ? question.options_ur : question.options_en;
  const explanation = isUrdu
    ? question.explanation_ur
    : question.explanation_en;
  const progress = `${((questionIndex + 1) / questions.length) * 100}%` as `${number}%`;

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.appBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to start"
            testID="quiz-back"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: colors.card, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="arrow-left" size={21} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.appBarTitle, { color: colors.foreground }]}>
            {COUNTRY_LABELS[country]} quiz
          </Text>
        </View>

        <View style={styles.progressHeader}>
          <Text style={[styles.questionCount, { color: colors.foreground }]}>
            Question {questionIndex + 1}/{questions.length}
          </Text>
          <View
            accessibilityRole="tablist"
            style={[styles.languageToggle, { backgroundColor: colors.muted }]}
          >
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: language === 'en' }}
              testID="language-en"
              onPress={() => setLanguage('en')}
              style={[
                styles.languageOption,
                language === 'en' && [
                  styles.languageSelected,
                  { backgroundColor: colors.primary },
                ],
              ]}
            >
              <Text
                style={[
                  styles.languageText,
                  { color: language === 'en' ? colors.primaryForeground : colors.foreground },
                ]}
              >
                EN
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: language === 'ur' }}
              testID="language-ur"
              onPress={() => setLanguage('ur')}
              style={[
                styles.languageOption,
                language === 'ur' && [
                  styles.languageSelected,
                  { backgroundColor: colors.primary },
                ],
              ]}
            >
              <Text
                style={[
                  styles.languageText,
                  styles.urduToggle,
                  {
                    color:
                      language === 'ur'
                        ? colors.primaryForeground
                        : colors.foreground,
                  },
                ]}
              >
                اردو
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: questions.length,
            now: questionIndex + 1,
          }}
          style={[styles.progressTrack, { backgroundColor: colors.border }]}
        >
          <View
            style={[
              styles.progressFill,
              { backgroundColor: colors.primary, width: progress },
            ]}
          />
        </View>

        <Text
          style={[
            styles.questionText,
            { color: colors.foreground },
            isUrdu && styles.urduQuestionText,
          ]}
        >
          {questionText}
        </Text>

        <View style={styles.options}>
          {options.map((option, index) => {
            const isCorrect = answered && index === question.correct_index;
            const isSelectedWrong =
              answered &&
              selectedAnswer === index &&
              index !== question.correct_index;
            const optionBackground = isCorrect
              ? colors.successBackground
              : isSelectedWrong
                ? colors.errorBackground
                : colors.card;
            const optionBorder = isCorrect
              ? colors.success
              : isSelectedWrong
                ? colors.error
                : colors.border;

            return (
              <Pressable
                key={`${question.id}-${index}`}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: answered,
                  selected: selectedAnswer === index,
                }}
                testID={`answer-option-${index + 1}`}
                disabled={answered}
                onPress={() => chooseAnswer(index)}
                style={({ pressed }) => [
                  styles.optionCard,
                  {
                    backgroundColor: optionBackground,
                    borderColor: optionBorder,
                    opacity: pressed && !answered ? 0.76 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: colors.foreground },
                    isUrdu && styles.urduOptionText,
                  ]}
                >
                  {option}
                </Text>
                {isCorrect ? (
                  <Feather name="check-circle" size={21} color={colors.success} />
                ) : isSelectedWrong ? (
                  <Feather name="x-circle" size={21} color={colors.error} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {answered ? (
          <>
            <View
              style={[
                styles.explanationCard,
                { backgroundColor: colors.primaryTint },
              ]}
            >
              <Text
                style={[
                  styles.explanationTitle,
                  { color: colors.foreground },
                ]}
              >
                Explanation
              </Text>
              <Text
                style={[
                  styles.explanationText,
                  { color: colors.foreground },
                  isUrdu && styles.urduExplanationText,
                ]}
              >
                {explanation}
              </Text>
              <Text
                style={[
                  styles.sourceText,
                  { color: colors.mutedForeground },
                ]}
              >
                Source: {question.source}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              testID="quiz-next"
              onPress={continueQuiz}
              style={({ pressed }) => [
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.primaryButtonText,
                  { color: colors.primaryForeground },
                ]}
              >
                {questionIndex === questions.length - 1 ? 'See result' : 'Next'}
              </Text>
              <Feather
                name={
                  questionIndex === questions.length - 1
                    ? 'bar-chart-2'
                    : 'arrow-right'
                }
                size={18}
                color={colors.primaryForeground}
              />
            </Pressable>
          </>
        ) : null}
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
    gap: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  loadingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  errorTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  appBar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appBarTitle: {
    flex: 1,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    lineHeight: 26,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  questionCount: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  languageToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    padding: 4,
  },
  languageOption: {
    minWidth: 48,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
  },
  languageSelected: {},
  languageText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
  urduToggle: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 14,
    lineHeight: 28,
  },
  progressTrack: { height: 8, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  questionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    lineHeight: 27,
    marginTop: 4,
  },
  urduQuestionText: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 20,
    lineHeight: 40,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  options: { gap: 12 },
  optionCard: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  urduOptionText: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 18,
    lineHeight: 36,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  explanationCard: { borderRadius: 16, padding: 16, gap: 8 },
  explanationTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  explanationText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  urduExplanationText: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 18,
    lineHeight: 36,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sourceText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 17,
  },
  primaryButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
});
