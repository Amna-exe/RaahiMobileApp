// M3a-05
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { StatTile } from '@/src/components/ui/StatTile';
import { useColors } from '@/hooks/useColors';
import { loadAttempts, type ExamAttempt } from '@/src/storage/attempts';
import { loadBookmarks } from '@/src/storage/bookmarks';
import { loadMockMistakes, type MockMistake } from '@/src/storage/mistakes';
import { loadSettings } from '@/src/storage/settings';
import type { CountryCode } from '@/src/data/questionRepository';

type ProgressView = 'overview' | 'saved';

function percentage(score: number, total: number): number {
  const safeScore = Number(score) || 0;
  const safeTotal = Number(total) || 0;
  if (safeTotal <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((safeScore / safeTotal) * 100) || 0));
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString();
}

function attemptTypeLabel(type: ExamAttempt['type']): string {
  return type === 'mock' ? 'Mock' : 'Quiz';
}

export default function ProgressScreen() {
  const colors = useColors();
  const [view, setView] = useState<ProgressView>('overview');
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [mistakes, setMistakes] = useState<MockMistake[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadSettings(), loadAttempts(), loadMockMistakes(), loadBookmarks()])
        .then(([settings, loadedAttempts, loadedMistakes, loadedBookmarks]) => {
          if (!active) return;
          setCountry(settings.country);
          setAttempts(loadedAttempts);
          setMistakes(loadedMistakes);
          setBookmarks(loadedBookmarks);
          setError(null);
        })
        .catch(() => {
          if (active) setError('Could not load saved progress from this device.');
        });

      return () => {
        active = false;
      };
    }, []),
  );

  const countryAttempts = country
    ? attempts.filter((attempt) => attempt.country === country)
    : attempts;
  const recentAttempts = [...countryAttempts]
    .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt))
    .slice(0, 6);
  const answered = countryAttempts.reduce(
    (sum, attempt) => sum + (Number(attempt.total) || 0),
    0,
  );
  const correct = countryAttempts.reduce(
    (sum, attempt) => sum + (Number(attempt.score) || 0),
    0,
  );
  const accuracy = percentage(correct, answered);
  const readiness = countryAttempts.length > 0 ? accuracy : 0;
  const readinessLabel =
    readiness >= 80 ? 'HIGH' : readiness >= 60 ? 'MEDIUM' : 'LOW';

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.screen, { backgroundColor: colors.surface }]}
    >
      <TopBar title="Progress" showLogo />
      <ScreenContainer scroll>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Progress & readiness
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Based on your recent quizzes
          </Text>
        </View>

        <SegmentedControl
          options={['overview', 'saved'] as const}
          value={view}
          onChange={setView}
          labels={{ overview: 'Overview', saved: 'Saved' }}
        />

        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

        {view === 'overview' ? (
          <>
            <Card>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                    Exam Readiness
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
                    Your current estimate
                  </Text>
                </View>
                {countryAttempts.length > 0 ? (
                  <Chip variant="success">Ready for practice</Chip>
                ) : null}
              </View>
              {countryAttempts.length === 0 ? (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  Take a quiz to see your readiness
                </Text>
              ) : (
                <>
                  <View style={styles.readinessRow}>
                    <View style={styles.readinessCopy}>
                      <Text style={[styles.readinessValue, { color: colors.primaryContainer }]}>
                        {readiness}%
                      </Text>
                      <Text style={[styles.description, { color: colors.mutedForeground }]}>
                        Estimate based on your last {countryAttempts.length} quizzes. Not a guarantee of passing.
                      </Text>
                    </View>
                    <View style={styles.ringColumn}>
                      <ProgressRing progress={readiness / 100} size={96}>
                        <Text style={[styles.ringValue, { color: colors.primaryContainer }]}>
                          {readinessLabel}
                        </Text>
                      </ProgressRing>
                    </View>
                  </View>
                  <View style={styles.stats}>
                    <StatTile value={answered} label="Answered" />
                    <StatTile value={accuracy} suffix="%" label="Accuracy" />
                    <StatTile value={countryAttempts.length} label="Quizzes" />
                  </View>
                </>
              )}
            </Card>

            <Card>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                    Score trajectory
                  </Text>
                  <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
                    Last {recentAttempts.length} attempts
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
                  {recentAttempts.map((attempt) => {
                    const score = percentage(attempt.score, attempt.total);
                    return (
                      <View
                        key={`${attempt.finishedAt}-${attempt.type}`}
                        style={[styles.attemptRow, { backgroundColor: colors.surfaceLow }]}
                      >
                        <View style={styles.attemptCopy}>
                          <Text style={[styles.attemptTitle, { color: colors.foreground }]}>
                            {attemptTypeLabel(attempt.type)}
                          </Text>
                          <Text style={[styles.attemptDate, { color: colors.mutedForeground }]}>
                            {formatDate(attempt.finishedAt)}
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
            <Card>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                Mistakes ({mistakes.length})
              </Text>
              {mistakes.length === 0 ? (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  No saved mistakes yet
                </Text>
              ) : (
                mistakes.map((mistake) => (
                  <View
                    key={`${mistake.questionId}-${mistake.finishedAt}`}
                    style={[styles.savedRow, { borderBottomColor: colors.border }]}
                  >
                    <Text style={[styles.savedText, { color: colors.foreground }]}>
                      {mistake.questionId}
                    </Text>
                  </View>
                ))
              )}
            </Card>
            <Card>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                Bookmarks ({bookmarks.length})
              </Text>
              {bookmarks.length === 0 ? (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  No bookmarks yet
                </Text>
              ) : (
                bookmarks.map((bookmark) => (
                  <View
                    key={bookmark}
                    style={[styles.savedRow, { borderBottomColor: colors.border }]}
                  >
                    <Text style={[styles.savedText, { color: colors.foreground }]}>
                      {bookmark}
                    </Text>
                  </View>
                ))
              )}
            </Card>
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
  error: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  cardSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  empty: { marginTop: 16, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  readinessRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  readinessCopy: { flex: 1, gap: 8 },
  readinessValue: { fontFamily: 'Inter_700Bold', fontSize: 40, lineHeight: 48 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  ringColumn: { alignItems: 'center' },
  ringValue: { fontFamily: 'Inter_700Bold', fontSize: 11, lineHeight: 15 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 20 },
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
  savedRow: { minHeight: 48, justifyContent: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  savedText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
});
