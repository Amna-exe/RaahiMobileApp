// M3a-03
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { LanguageToggle, type Language } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import {
  questionRepository,
  type CountryCode,
  type QuizQuestion,
} from '@/src/data/questionRepository';
import { loadBookmarks, saveBookmarks } from '@/src/storage/bookmarks';
import { savePracticeMistake } from '@/src/storage/mistakes';
import { loadSettings } from '@/src/storage/settings';

function parseCountry(value: string | string[] | undefined): CountryCode | null {
  if (value === 'UK' || value === 'ON') return value;
  return null;
}

const letters = ['A', 'B', 'C', 'D'] as const;

export default function QuizScreen() {
  const colors = useColors();
  const {
    country: rawCountry,
    topic: rawTopic,
    questionIds: rawQuestionIds,
  } = useLocalSearchParams<{
    country?: string | string[];
    topic?: string | string[];
    questionIds?: string | string[];
  }>();
  const country = parseCountry(rawCountry);
  const topic =
    typeof rawTopic === 'string' && rawTopic !== 'All' ? rawTopic : undefined;
  const questionIds =
    typeof rawQuestionIds === 'string'
      ? rawQuestionIds.split(',').filter(Boolean)
      : [];
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [language, setLanguage] = useState<Language>('en');
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings().then((settings) => setLanguage(settings.language));
  }, []);

  useEffect(() => {
    if (!country) {
      router.replace('/');
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([
      questionRepository.getQuestions(country, topic),
      loadBookmarks(),
    ])
      .then(([loadedQuestions, bookmarks]) => {
        if (active) {
          const filteredQuestions =
            questionIds.length > 0
              ? loadedQuestions.filter((loadedQuestion) =>
                  questionIds.includes(loadedQuestion.id),
                )
              : loadedQuestions;
          setQuestions(filteredQuestions);
          setBookmarked(bookmarks.includes(filteredQuestions[0]?.id ?? ''));
          setLoadError(null);
        }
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
  }, [country, questionIds.join(','), topic]);

  const question = questions[questionIndex];
  const answered = selectedAnswer !== null;
  const isUrdu = language === 'ur';

  useEffect(() => {
    if (!question) return;
    loadBookmarks()
      .then((bookmarks) => setBookmarked(bookmarks.includes(question.id)))
      .catch(() => setBookmarked(false));
  }, [question]);

  async function chooseAnswer(index: number) {
    if (answered || !question) return;
    setSelectedAnswer(index);
    if (index === question.correct_index) {
      setScore((currentScore) => currentScore + 1);
      return;
    }

    try {
      await savePracticeMistake({
        country: question.country,
        questionId: question.id,
        selectedIndex: index,
        correctIndex: question.correct_index,
        finishedAt: new Date().toISOString(),
        type: 'practice',
      });
    } catch {
      setLoadError('Could not save this mistake on the device.');
    }
  }

  async function toggleBookmark() {
    if (!question) return;
    const bookmarks = await loadBookmarks();
    const next = bookmarks.includes(question.id)
      ? bookmarks.filter((id) => id !== question.id)
      : [...bookmarks, question.id];
    await saveBookmarks(next);
    setBookmarked(!bookmarked);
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
          finishedAt: new Date().toISOString(),
        },
      });
      return;
    }

    setQuestionIndex((currentIndex) => currentIndex + 1);
    setSelectedAnswer(null);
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
        <Text style={[styles.errorTitle, { color: colors.error }]}>
          {loadError ?? 'This quiz is not available.'}
        </Text>
        <PrimaryButton title="Back to start" onPress={() => router.replace('/')} />
      </SafeAreaView>
    );
  }

  const progress = (questionIndex + 1) / questions.length;
  const explanation = isUrdu ? question.explanation_ur : question.explanation_en;

  async function openSource() {
    if (!question.source_url || !question.source_url.startsWith('https://')) return;
    try {
      await Linking.openURL(question.source_url);
    } catch {
      return;
    }
  }

  function SourceLine() {
    const sourceText = `Source: ${question.source_ref}`;
    if (!question.source_url) {
      return (
        <Text style={[styles.sourceLine, { color: colors.mutedForeground }]}>
          {sourceText}
        </Text>
      );
    }
    return (
      <Pressable accessibilityRole="link" onPress={() => void openSource()}>
        <Text style={[styles.sourceLine, { color: colors.primary }]}>
          {sourceText}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScreenContainer scroll>
        <View style={styles.topRow}>
          <View style={styles.questionCountRow}>
            <Text style={[styles.questionCount, { color: colors.foreground }]}>
              Question {questionIndex + 1} / {questions.length}
            </Text>
            <Chip variant="primaryFixed">{question.topic}</Chip>
          </View>
          <View style={styles.topActions}>
            <LanguageToggle language={language} onChange={setLanguage} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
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
              accessibilityLabel="Question illustration"
              source={{ uri: question.image }}
              style={styles.questionImage}
              resizeMode="contain"
            />
          ) : null}
          <SourceLine />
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
                onPress={() => chooseAnswer(index)}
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
              {question.source_url ? (
                <Pressable accessibilityRole="link" onPress={() => void openSource()}>
                  <Text style={[styles.sourceText, { color: colors.primary }]}>
                    Source: {question.source_ref}
                  </Text>
                </Pressable>
              ) : (
                <Text style={[styles.sourceText, { color: colors.mutedForeground }]}>
                  Source: {question.source_ref}
                </Text>
              )}
            </View>
          </View>
        ) : null}

        {answered ? (
          <PrimaryButton
            title={questionIndex === questions.length - 1 ? 'Finish' : 'Next'}
            onPress={continueQuiz}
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
  questionCountRow: { flex: 1, gap: 10 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  questionCount: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 28 },
  bookmark: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  questionText: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  urduQuestion: { marginTop: 16, fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 20, lineHeight: 40, textAlign: 'right', writingDirection: 'rtl' },
  questionImage: { width: '100%', height: 180, marginTop: 16 },
  sourceLine: { marginTop: 16, fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  options: { gap: 12 },
  optionCard: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 14 },
  letter: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  optionCopy: { flex: 1, gap: 3 },
  optionText: { fontFamily: 'Inter_500Medium', fontSize: 16, lineHeight: 24 },
  urduOptionText: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 16, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, padding: 14 },
  tipCopy: { flex: 1, gap: 4 },
  tipTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  explanationText: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  urduExplanationText: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 17, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' },
  sourceText: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
