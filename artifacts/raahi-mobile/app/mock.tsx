// M4-02
import { useEffect, useRef, useState } from 'react';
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
import { LanguageToggle, type Language } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { useExitGuard } from '@/hooks/useExitGuard';
import { EXAM_CONFIGS } from '@/src/config/exams';
import { UNANSWERED } from '@/src/quiz/mockScoring';
import { loadSettings } from '@/src/storage/settings';
import {
  COUNTRY_LABELS,
  parseCountry,
  questionRepository,
  type QuizQuestion,
} from '@/src/data/questionRepository';

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export default function MockScreen() {
  const colors = useColors();
  const { country: rawCountry } = useLocalSearchParams<{
    country?: string | string[];
  }>();
  const country = parseCountry(rawCountry);
  const exam = country ? EXAM_CONFIGS[country] : null;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [flaggedIndices, setFlaggedIndices] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [language, setLanguage] = useState<Language>('en');
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  useEffect(() => {
    loadSettings()
      .then((settings) => setLanguage(settings.language))
      .catch(() => undefined);
  }, []);
  const deadlineRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  const submitRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!country || !exam) {
      router.replace('/');
      return;
    }

    let active = true;
    questionRepository
      .getRandomQuestions(country, exam.totalQuestions)
      .then((loadedQuestions) => {
        if (loadedQuestions.length === 0) {
          throw new Error('No questions are available for this country.');
        }
        if (!active) return;

        setQuestions(loadedQuestions);
        setAnswers(Array.from({ length: loadedQuestions.length }, () => null));
        deadlineRef.current =
          exam.minutes === null
            ? null
            : Date.now() + exam.minutes * 60 * 1000;
        setSecondsLeft(
          exam.minutes === null ? null : exam.minutes * 60,
        );
        setLoadError(null);
      })
      .catch(() => {
        if (active) setLoadError('Questions could not be loaded for this mock test.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [country, exam]);

  const leave = useExitGuard({
    active: questions.length > 0,
    title: 'Leave the mock test?',
    message: 'Your answers will be lost and no result will be saved.',
    actionLabel: 'Leave test',
  });

  function submitMock() {
    if (!country || submittedRef.current || questions.length === 0) return;
    submittedRef.current = true;
    router.replace({
      pathname: '/mock-results',
      params: {
        country,
        questionIds: questions.map((question) => question.id).join(','),
        answers: answers.map((answer) => answer ?? UNANSWERED).join(','),
        finishedAt: new Date().toISOString(),
      },
    });
  }

  submitRef.current = submitMock;

  useEffect(() => {
    if (loading || !exam || exam.minutes === null || questions.length === 0) {
      return;
    }

    const timer = setInterval(() => {
      const deadline = deadlineRef.current;
      if (deadline === null) return;
      setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);

    return () => clearInterval(timer);
  }, [exam, loading, questions.length]);

  useEffect(() => {
    if (secondsLeft === 0) submitRef.current();
  }, [secondsLeft]);

  if (!country || !exam) return null;

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.supportingText, { color: colors.mutedForeground }]}>
          Preparing mock test…
        </Text>
      </SafeAreaView>
    );
  }

  if (loadError || questions.length === 0) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {loadError ?? 'This mock test is unavailable.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          testID="mock-error-back"
          onPress={() => router.replace('/')}
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
            Back to practice
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const question = questions[questionIndex];
  const isUrdu = language === 'ur';
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = flaggedIndices.length;

  if (isReviewing) {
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
              accessibilityLabel="Back to test"
              testID="mock-review-back"
              onPress={() => setIsReviewing(false)}
              style={[styles.iconButton, { backgroundColor: colors.card }]}
            >
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </Pressable>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Review your answers
            </Text>
            {secondsLeft !== null ? (
              <Text
                accessibilityLabel={`Time remaining ${formatTime(secondsLeft)}`}
                style={[
                  styles.timer,
                  { color: secondsLeft <= 60 ? colors.error : colors.foreground },
                ]}
              >
                {formatTime(secondsLeft)}
              </Text>
            ) : null}
          </View>

          <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
            Answered {answeredCount} · Unanswered {unansweredCount} · Flagged {flaggedCount}
          </Text>

          <View style={styles.reviewList}>
            {questions.map((reviewQuestion, index) => {
              const answered = answers[index] !== null && answers[index] !== undefined;
              const flagged = flaggedIndices.includes(index);
              const status = [
                answered ? 'Answered' : 'Unanswered',
                ...(flagged ? ['Flagged'] : []),
              ].join(' · ');
              return (
                <Pressable
                  key={reviewQuestion.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Question ${index + 1}, ${status}. Tap to jump.`}
                  testID={`mock-review-question-${index + 1}`}
                  onPress={() => {
                    setQuestionIndex(index);
                    setIsReviewing(false);
                  }}
                  style={({ pressed }) => [
                    styles.reviewRow,
                    {
                      backgroundColor: colors.card,
                      borderColor: flagged ? colors.primary : colors.border,
                      opacity: pressed ? 0.76 : 1,
                    },
                  ]}
                >
                  <View style={styles.reviewRowCopy}>
                    <Text style={[styles.reviewRowTitle, { color: colors.foreground }]}>
                      Question {index + 1}
                    </Text>
                    <Text style={[styles.supportingText, { color: colors.mutedForeground }]}>
                      {status}
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            testID="mock-submit"
            onPress={submitMock}
            style={({ pressed }) => [
              styles.primaryButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
              Submit mock test
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!question) return null;

  const selectedAnswer = answers[questionIndex];
  const progress =
    `${((questionIndex + 1) / questions.length) * 100}%` as `${number}%`;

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
            accessibilityLabel="Exit mock test"
            testID="mock-exit"
            onPress={() => void leave()}
            style={[styles.iconButton, { backgroundColor: colors.card }]}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {COUNTRY_LABELS[country]} mock
          </Text>
          {secondsLeft !== null ? (
            <Text
              accessibilityLabel={`Time remaining ${formatTime(secondsLeft)}`}
              testID="mock-timer"
              style={[
                styles.timer,
                { color: secondsLeft <= 60 ? colors.error : colors.foreground },
              ]}
            >
              {formatTime(secondsLeft)}
            </Text>
          ) : null}
        </View>

        <View style={styles.questionHeader}>
          <Text style={[styles.questionCount, { color: colors.foreground }]}>
            Question {questionIndex + 1}/{questions.length}
          </Text>
          <LanguageToggle language={language} onChange={setLanguage} />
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

        <View style={styles.questionActions}>
          <Text
            style={[
              styles.questionText,
              { color: colors.foreground },
              isUrdu && styles.urduQuestionText,
            ]}
          >
            {isUrdu ? question.text_ur : question.text_en}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: flaggedIndices.includes(questionIndex) }}
            accessibilityLabel={
              flaggedIndices.includes(questionIndex)
                ? 'Remove flag from question'
                : 'Flag question for review'
            }
            testID="mock-flag"
            onPress={() =>
              setFlaggedIndices((current) =>
                current.includes(questionIndex)
                  ? current.filter((index) => index !== questionIndex)
                  : [...current, questionIndex].sort((a, b) => a - b),
              )
            }
            style={[
              styles.flagButton,
              {
                backgroundColor: flaggedIndices.includes(questionIndex)
                  ? colors.primaryTint
                  : colors.card,
                borderColor: flaggedIndices.includes(questionIndex)
                  ? colors.primary
                  : colors.border,
              },
            ]}
          >
            <Feather
              name="flag"
              size={18}
              color={
                flaggedIndices.includes(questionIndex)
                  ? colors.primary
                  : colors.mutedForeground
              }
            />
          </Pressable>
        </View>

        <View style={styles.options}>
          {(isUrdu ? question.options_ur : question.options_en).map(
            (option, index) => {
              const selected = selectedAnswer === index;
              return (
                <Pressable
                  key={`${question.id}-${index}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  testID={`mock-option-${index + 1}`}
                  onPress={() =>
                    setAnswers((current) =>
                      current.map((answer, answerIndex) =>
                        answerIndex === questionIndex ? index : answer,
                      ),
                    )
                  }
                  style={({ pressed }) => [
                    styles.optionCard,
                    {
                      backgroundColor: selected ? colors.primaryTint : colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                      opacity: pressed ? 0.76 : 1,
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
                  <View
                    style={[
                      styles.selectionIndicator,
                      {
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    {selected ? (
                      <View
                        style={[
                          styles.selectionDot,
                          { backgroundColor: colors.primary },
                        ]}
                      />
                    ) : null}
                  </View>
                </Pressable>
              );
            },
          )}
        </View>

        <View style={styles.navigation}>
          {questionIndex > 0 ? (
            <Pressable
              accessibilityRole="button"
              testID="mock-previous"
              onPress={() => setQuestionIndex(questionIndex - 1)}
              style={({ pressed }) => [
                styles.secondaryButton,
                { borderColor: colors.border, opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.foreground }]}>
                Previous
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            testID="mock-next"
            onPress={() => {
              if (questionIndex === questions.length - 1) {
                setIsReviewing(true);
              } else {
                setQuestionIndex(questionIndex + 1);
              }
            }}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.navigationPrimary,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text style={[styles.primaryButtonText, { color: colors.primaryForeground }]}>
              {questionIndex === questions.length - 1 ? 'Review & submit' : 'Next'}
            </Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          testID="mock-open-review"
          onPress={() => setIsReviewing(true)}
          style={styles.reviewLink}
        >
          <Text style={[styles.reviewLinkText, { color: colors.primary }]}>
            Review answers
          </Text>
        </Pressable>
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
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  timer: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  questionHeader: {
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
  progressTrack: { height: 8, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  questionActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  questionText: {
    flex: 1,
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
  flagButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 14,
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
  selectionIndicator: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 10,
  },
  selectionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  urduOptionText: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 18,
    lineHeight: 36,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  navigationPrimary: { flex: 1 },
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
  secondaryButton: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  reviewLink: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewLinkText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },
  summaryText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  reviewList: { gap: 10 },
  reviewRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  reviewRowCopy: { flex: 1, gap: 2 },
  reviewRowTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 22,
  },
  supportingText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 19,
  },
  errorText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
});
