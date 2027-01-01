// M3a-03, M3b-02
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LanguageToggle, type Language } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { useExitGuard } from '@/hooks/useExitGuard';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { SourceLine } from '@/src/components/ui/SourceLine';
import {
  parseCountry,
  questionRepository,
  type QuizQuestion,
} from '@/src/data/questionRepository';
import { parseQuizMode, selectQuizQuestions } from '@/src/quiz/selection';
import { saveAttempt, type AttemptAnswer } from '@/src/storage/attempts';
import { loadBookmarks, setBookmark } from '@/src/storage/bookmarks';
import { loadMistakes, removeMistake, saveMistakes } from '@/src/storage/mistakes';
import { loadSettings } from '@/src/storage/settings';
import { tutorUrl } from '@/src/tutor/client';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

// The next question appears under the finger that tapped Next, so a double tap
// must not answer it.
const DOUBLE_TAP_MS = 400;
const letters = ['A', 'B', 'C', 'D'] as const;

export default function QuizScreen() {
  const colors = useColors();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{
    country?: string;
    mode?: string;
    topic?: string;
    questionIds?: string;
  }>();
  const country = parseCountry(params.country);
  const mode = parseQuizMode(params.mode) ?? 'quick';
  const { topic, questionIds } = params;
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  // These refs make repeated taps harmless before the screen re-renders.
  const answeredIndexRef = useRef(-1);
  const advancedAtRef = useRef(0);
  const finishingRef = useRef(false);
  const finishedAtRef = useRef<string | null>(null);

  useEffect(() => {
    loadSettings()
      .then((settings) => setLanguage(settings.language))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!country) {
      router.replace('/');
      return;
    }

    let active = true;
    setLoading(true);
    async function load(selectedCountry: NonNullable<typeof country>) {
      const bank = await questionRepository.getQuestions(selectedCountry);
      const savedIds =
        mode === 'mistakes'
          ? (await loadMistakes(selectedCountry)).map((mistake) => mistake.questionId)
          : mode === 'bookmarks'
            ? await loadBookmarks()
            : questionIds?.split(',');
      return selectQuizQuestions(bank, { mode, topic, questionIds: savedIds });
    }

    load(country)
      .then((selected) => {
        if (!active) return;
        setQuestions(selected);
        setLoadError(null);
      })
      .catch(() => {
        if (active) setLoadError('Questions could not be loaded from this device.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [country, mode, questionIds, topic]);

  const question = questions[questionIndex];
  const answered = selectedAnswer !== null;
  const isUrdu = language === 'ur';

  useEffect(() => {
    if (!question) return;
    loadBookmarks()
      .then((bookmarks) => setBookmarked(bookmarks.includes(question.id)))
      .catch(() => setBookmarked(false));
  }, [question]);

  const leave = useExitGuard({
    active: answers.length > 0,
    title: 'Leave this quiz?',
    message: 'Your score for this quiz will not be saved. Mistakes you made are kept.',
    actionLabel: 'Leave',
  });

  async function chooseAnswer(index: number) {
    if (!question || answeredIndexRef.current === questionIndex) return;
    if (Date.now() - advancedAtRef.current < DOUBLE_TAP_MS) return;
    answeredIndexRef.current = questionIndex;
    const correct = index === question.correct_index;
    setSelectedAnswer(index);
    setAnswers((current) => [
      ...current,
      { questionId: question.id, topic: question.topic, correct, selectedIndex: index },
    ]);

    try {
      if (!correct) {
        await saveMistakes([
          {
            country: question.country,
            questionId: question.id,
            selectedIndex: index,
            correctIndex: question.correct_index,
            finishedAt: new Date().toISOString(),
            type: 'practice',
          },
        ]);
      } else if (mode === 'mistakes' || mode === 'question') {
        // Getting it right during review clears it from My mistakes.
        await removeMistake(question.id);
      }
    } catch {
      setSaveError('My mistakes could not be updated on this device. You can keep going.');
    }
  }

  async function toggleBookmark() {
    if (!question) return;
    const next = !bookmarked;
    setBookmarked(next);
    try {
      await setBookmark(question.id, next);
    } catch {
      setBookmarked(!next);
      setSaveError('The bookmark could not be saved on this device.');
    }
  }

  async function continueQuiz() {
    if (!country || !answered) return;
    setSaveError(null);

    if (questionIndex < questions.length - 1) {
      advancedAtRef.current = Date.now();
      setQuestionIndex(questionIndex + 1);
      setSelectedAnswer(null);
      return;
    }

    if (finishingRef.current) return;
    finishingRef.current = true;
    finishedAtRef.current ??= new Date().toISOString();
    const score = answers.filter((answer) => answer.correct).length;
    try {
      await saveAttempt({
        country,
        score,
        total: questions.length,
        finishedAt: finishedAtRef.current,
        type: 'quiz',
        answers,
      });
    } catch {
      finishingRef.current = false;
      setSaveError('Your result could not be saved. Tap Finish to try again.');
      return;
    }
    // Replacing the quiz means Back cannot return here and finish it twice.
    router.replace({
      pathname: '/summary',
      params: {
        country,
        mode,
        score: String(score),
        total: String(questions.length),
        ...(topic ? { topic } : {}),
        ...(questionIds ? { questionIds } : {}),
      },
    });
  }

  if (loading) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
          Loading questions…
        </Text>
      </SafeAreaView>
    );
  }

  if (loadError || !question || !country) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: loadError ? colors.error : colors.foreground }]}>
          {loadError ??
            (mode === 'mistakes'
              ? 'No mistakes left to review.'
              : mode === 'bookmarks'
                ? 'You have no bookmarks for this country.'
                : 'This quiz is not available.')}
        </Text>
        <PrimaryButton title="Back to start" onPress={() => router.replace('/')} />
      </SafeAreaView>
    );
  }

  const progress = (questionIndex + 1) / questions.length;
  const explanation = isUrdu ? question.explanation_ur : question.explanation_en;

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      {/* The key starts each question at the top of the page. */}
      <ScreenContainer key={question.id} scroll>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Leave quiz')}
            testID="quiz-exit"
            onPress={() => void leave()}
            style={[styles.bookmark, { backgroundColor: colors.card }]}
          >
            <MaterialIcons name="close" size={24} color={colors.foreground} />
          </Pressable>
          <View style={styles.topActions}>
            <LanguageToggle language={language} onChange={setLanguage} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(bookmarked ? 'Remove bookmark' : 'Bookmark question')}
              accessibilityState={{ selected: bookmarked }}
              onPress={() => void toggleBookmark()}
              style={[styles.bookmark, { backgroundColor: colors.card }]}
            >
              <MaterialIcons
                name={bookmarked ? 'bookmark' : 'bookmark-border'}
                size={24}
                color={colors.primaryContainer}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.questionCountRow}>
          <Text style={[styles.questionCount, { color: colors.foreground }]}>
            {t('Question {number} / {total}', { number: questionIndex + 1, total: questions.length })}
          </Text>
          <Chip variant="primaryFixed">{question.topic}</Chip>
        </View>

        <ProgressBar progress={progress} />

        <Card>
          <Text style={[styles.questionText, { color: colors.foreground }]}>
            {question.text_en}
          </Text>
          <Text style={[styles.urduQuestion, { color: colors.primary }]}>
            {question.text_ur}
          </Text>
          {question.image ? (
            <Image
              accessibilityLabel={t('Question illustration')}
              source={{ uri: question.image }}
              style={styles.questionImage}
              resizeMode="contain"
            />
          ) : null}
          <SourceLine
                reference={question.source_ref}
                url={question.source_url}
                unverified={question.review_status !== 'verified'}
              />
        </Card>

        <View style={styles.options}>
          {question.options_en.map((option, index) => {
            const isCorrect = answered && index === question.correct_index;
            const isSelectedWrong =
              answered &&
              selectedAnswer === index &&
              index !== question.correct_index;
            const backgroundColor = isCorrect
              ? colors.successBackground
              : isSelectedWrong
                ? colors.errorBackground
                : colors.card;
            const borderColor = isCorrect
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
                onPress={() => void chooseAnswer(index)}
                style={({ pressed }) => [
                  styles.optionCard,
                  { backgroundColor, borderColor, opacity: pressed && !answered ? 0.76 : 1 },
                ]}
              >
                <View
                  style={[
                    styles.letter,
                    {
                      backgroundColor: isCorrect || isSelectedWrong
                        ? borderColor
                        : colors.primaryFixed,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.letterText,
                      { color: isCorrect || isSelectedWrong ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {letters[index]}
                  </Text>
                </View>
                <View style={styles.optionCopy}>
                  <Text style={[styles.optionText, { color: colors.foreground }]}>
                    {option}
                  </Text>
                  <Text style={[styles.urduOptionText, { color: colors.primary }]}>
                    {question.options_ur[index]}
                  </Text>
                </View>
                {isCorrect ? (
                  <MaterialIcons name="check-circle" size={22} color={colors.success} />
                ) : isSelectedWrong ? (
                  <MaterialIcons name="cancel" size={22} color={colors.error} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {answered ? (
          <View style={[styles.tipBox, { backgroundColor: colors.primaryTint }]}>
            <MaterialIcons name="lightbulb-outline" size={22} color={colors.primaryContainer} />
            <View style={styles.tipCopy}>
              <Text style={[styles.tipTitle, { color: colors.foreground }]}>Tip</Text>
              <Text
                style={[
                  styles.explanationText,
                  { color: colors.foreground },
                  isUrdu && styles.urduExplanationText,
                ]}
              >
                {explanation}
              </Text>
              <SourceLine
                reference={question.source_ref}
                url={question.source_url}
                unverified={question.review_status !== 'verified'}
              />
            </View>
          </View>
        ) : null}

        {answered && tutorUrl() ? (
          <PrimaryButton
            variant="secondary"
            title="Ask the tutor"
            onPress={() =>
              router.push({
                pathname: '/tutor',
                params: { questionId: question.id, selected: String(selectedAnswer) },
              })
            }
          />
        ) : null}

        {saveError ? (
          <Text accessibilityRole="alert" style={[styles.saveError, { color: colors.error }]}>{saveError}</Text>
        ) : null}

        {answered ? (
          <PrimaryButton
            title={questionIndex === questions.length - 1 ? 'Finish' : 'Next'}
            onPress={() => void continueQuiz()}
            showArrow
          />
        ) : null}
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 24 },
  loadingText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  errorTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24, textAlign: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  questionCountRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  questionCount: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 28 },
  bookmark: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  questionText: { textAlign: 'left', fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  urduQuestion: { marginTop: 16, fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 20, lineHeight: 40, textAlign: 'right' },
  questionImage: { width: '100%', height: 180, marginTop: 16 },
  options: { gap: 12 },
  optionCard: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 14 },
  letter: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  optionCopy: { flex: 1, gap: 3 },
  optionText: { textAlign: 'left', fontFamily: 'Inter_500Medium', fontSize: 16, lineHeight: 24 },
  urduOptionText: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 16, lineHeight: 32, textAlign: 'right' },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, padding: 14 },
  tipCopy: { flex: 1, gap: 4 },
  tipTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  explanationText: { textAlign: 'left', fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  urduExplanationText: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 17, lineHeight: 34, textAlign: 'right' },
  saveError: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20 },
});
