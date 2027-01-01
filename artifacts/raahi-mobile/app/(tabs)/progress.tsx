// M3a-05
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { ReadinessCard } from '@/src/components/ui/ReadinessCard';
import { SavedQuestions } from '@/src/components/ui/SavedQuestions';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { useColors } from '@/hooks/useColors';
import { loadAttempts, type ExamAttempt } from '@/src/storage/attempts';
import { loadBookmarks, setBookmark } from '@/src/storage/bookmarks';
import { loadMistakes, removeMistake, type Mistake } from '@/src/storage/mistakes';
import { useSettings } from '@/hooks/useSettings';
import { loadTopicProgress } from '@/src/storage/topicProgress';
import { getProgressStats, type TopicProgress } from '@/src/data/progressStats';
import { questionRepository } from '@/src/data/questionRepository';
import type { QuizMode } from '@/src/quiz/selection';
import { Text } from '@/src/components/ui/Text';
import { Notice } from '@/src/components/ui/Notice';
import { useTranslation } from '@/hooks/useTranslation';
import { formatDate } from '@/src/utils/formatDate';

type ProgressView = 'overview' | 'saved';

function percentage(score: number, total: number): number {
  const safeScore = Number(score) || 0;
  const safeTotal = Number(total) || 0;
  if (safeTotal <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((safeScore / safeTotal) * 100) || 0));
}

function attemptTypeLabel(type: ExamAttempt['type']): string {
  return type === 'mock' ? 'Mock' : 'Quiz';
}

export default function ProgressScreen() {
  const colors = useColors();
  const { t, language } = useTranslation();
  const view: ProgressView =
    useLocalSearchParams<{ view?: string }>().view === 'saved' ? 'saved' : 'overview';
  const { settings, failed } = useSettings();
  const country = settings?.country ?? null;
  const [attempts, setAttempts] = useState<ExamAttempt[] | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [topics, setTopics] = useState<TopicProgress[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [loadedAttempts, loadedMistakes, loadedBookmarks, loadedTopics] = await Promise.all([
        loadAttempts(),
        loadMistakes(),
        loadBookmarks(),
        country ? loadTopicProgress(country) : [],
      ]);
      setAttempts(loadedAttempts);
      setMistakes(loadedMistakes);
      setBookmarks(loadedBookmarks);
      setTopics(loadedTopics);
      setError(null);
    } catch {
      setError('Could not load saved progress from this device.');
    }
  }, [country]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const countryAttempts = getProgressStats(attempts ?? [], country).attempts;
  const recentAttempts = countryAttempts.slice(0, 6);
  const savedQuestions = (ids: string[]) =>
    questionRepository.getQuestionsByIds(ids).filter((question) => question.country === country);

  function openQuiz(mode: QuizMode, questionId?: string) {
    if (!country) return;
    router.push({
      pathname: '/quiz',
      params: { country, mode, ...(questionId ? { questionIds: questionId } : {}) },
    });
  }

  async function remove(action: Promise<void>) {
    try {
      await action;
      await load();
    } catch {
      setError('Could not remove the question. Try again.');
    }
  }

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.screen, { backgroundColor: colors.surface }]}
    >
      <TopBar title="Progress" showLogo />
      <ScreenContainer scroll>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Progress and readiness
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Based on your recent quizzes
          </Text>
        </View>

        <SegmentedControl
          options={['overview', 'saved'] as const}
          value={view}
          onChange={(next) => router.setParams({ view: next })}
          labels={{ overview: 'Overview', saved: 'Saved' }}
        />

        {error || failed ? (
          <Notice tone="error">{error ?? 'Could not load your settings from this device.'}</Notice>
        ) : null}

        {attempts === null ? null : view === 'overview' ? (
          <>
            <ReadinessCard attempts={attempts} country={country} topics={topics} />

            <Card>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                    Score trajectory
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
                    {recentAttempts.length === 1
                      ? 'Last attempt'
                      : t('Last {count} attempts', { count: recentAttempts.length })}
                  </Text>
                </View>
              </View>
              {recentAttempts.length === 0 ? (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  Complete a quiz to see your score trajectory
                </Text>
              ) : (
                <View style={styles.chart}>
                  {recentAttempts
                    .slice()
                    .reverse()
                    .map((attempt, index) => {
                      const score = percentage(attempt.score, attempt.total);
                      const barHeight = Math.max(4, Number(score) || 0);
                      return (
                        <View key={`${attempt.finishedAt}-${index}`} style={styles.barColumn}>
                          <Text style={[styles.barValue, { color: colors.foreground }]}>
                            {score}%
                          </Text>
                          <View style={styles.barTrack}>
                            <View
                              style={[
                                styles.bar,
                                {
                                  height: Number((120 * barHeight) / 100) || 0,
                                  backgroundColor: colors.primaryContainer,
                                },
                              ]}
                            />
                          </View>
                          <Text style={[styles.barLabel, { color: colors.mutedForeground }]}>
                            {index + 1}
                          </Text>
                        </View>
                      );
                    })}
                </View>
              )}
            </Card>

            <Card>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                  Recent attempts
                </Text>
                <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
                  {countryAttempts.length}
                </Text>
              </View>
              {recentAttempts.length === 0 ? (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  No attempts yet
                </Text>
              ) : (
                <View style={styles.attempts}>
                  {recentAttempts.map((attempt, index) => {
                    const score = percentage(attempt.score, attempt.total);
                    return (
                      <View
                        key={`${attempt.finishedAt}-${index}`}
                        style={[styles.attemptRow, { backgroundColor: colors.surfaceLow }]}
                      >
                        <View style={styles.attemptCopy}>
                          <Text style={[styles.attemptTitle, { color: colors.foreground }]}>
                            {attemptTypeLabel(attempt.type)}
                          </Text>
                          <Text style={[styles.attemptDate, { color: colors.mutedForeground }]}>
                            {formatDate(attempt.finishedAt, language)}
                          </Text>
                        </View>
                        <View style={styles.attemptScore}>
                          <Text style={[styles.attemptValue, { color: colors.foreground }]}>
                            {Number(attempt.score) || 0} / {Number(attempt.total) || 0}
                          </Text>
                          <Text style={[styles.attemptPercent, { color: colors.mutedForeground }]}>
                            {score}%
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </Card>
          </>
        ) : (
          <>
            <SavedQuestions
              title="Mistakes"
              emptyText="No saved mistakes yet"
              hint="Answer a question correctly to clear it from this list."
              practiseLabel="Practise my mistakes"
              removeLabel="Remove mistake"
              questions={savedQuestions(mistakes.map((mistake) => mistake.questionId))}
              language={language}
              onOpen={(question) => openQuiz('question', question.id)}
              onPractise={() => openQuiz('mistakes')}
              onRemove={(question) => void remove(removeMistake(question.id))}
            />
            <SavedQuestions
              title="Bookmarks"
              emptyText="No bookmarks yet"
              practiseLabel="Practise my bookmarks"
              removeLabel="Remove bookmark"
              questions={savedQuestions(bookmarks)}
              language={language}
              onOpen={(question) => openQuiz('question', question.id)}
              onPractise={() => openQuiz('bookmarks')}
              onRemove={(question) => void remove(setBookmark(question.id, false))}
            />
          </>
        )}
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heading: { gap: 4 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  cardSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  empty: { marginTop: 16, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  chart: { height: 190, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', gap: 8, marginTop: 20 },
  barColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  barValue: { fontFamily: 'Inter_600SemiBold', fontSize: 11, lineHeight: 15 },
  barTrack: { width: '70%', height: 120, justifyContent: 'flex-end', borderRadius: 8, backgroundColor: 'transparent' },
  bar: { width: '100%', minHeight: 4, borderRadius: 8 },
  barLabel: { fontFamily: 'Inter_500Medium', fontSize: 11, lineHeight: 15 },
  attempts: { gap: 8, marginTop: 14 },
  attemptRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  attemptCopy: { gap: 3 },
  attemptTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  attemptDate: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  attemptScore: { alignItems: 'flex-end', gap: 2 },
  attemptValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  attemptPercent: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
