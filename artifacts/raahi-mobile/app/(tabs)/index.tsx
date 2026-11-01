// M3a-02
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { StatTile } from '@/src/components/ui/StatTile';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useColors } from '@/hooks/useColors';
import { EXAM_CONFIGS } from '@/src/config/exams';
import {
  questionRepository,
  type CountryCode,
} from '@/src/data/questionRepository';
import { ruleRepository, type Rule } from '@/src/data/ruleRepository';
import { loadAttempts, type ExamAttempt } from '@/src/storage/attempts';
import { loadMockMistakes } from '@/src/storage/mistakes';
import { loadSettings } from '@/src/storage/settings';
import { getProgressStats } from '@/src/data/progressStats';

function daysUntil(value: string): number {
  const date = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.ceil((date.getTime() - today.getTime()) / 86400000);
}

function countryName(country: CountryCode): string {
  return country === 'UK' ? 'United Kingdom' : 'Ontario, Canada';
}

function ActionCard({
  icon,
  title,
  subtitle,
  disabled,
  colors,
  onPress,
  chip,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  subtitle: string;
  disabled?: boolean;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
  chip?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.actionCard, { backgroundColor: colors.card, opacity: disabled ? 0.6 : 1 }]}
    >
      <View style={[styles.actionIcon, { backgroundColor: colors.primaryFixed }]}>
        <MaterialIcons name={icon} size={22} color={colors.primaryContainer} />
      </View>
      <View style={styles.actionCopy}>
        <Text style={[styles.actionTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.actionSubtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
      {chip ? <Chip variant="secondaryFixed">{chip}</Chip> : null}
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [testDate, setTestDate] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | undefined>();
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [tip, setTip] = useState<Rule | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadSettings(), loadAttempts(), loadMockMistakes()])
        .then(([settings, loadedAttempts, mistakes]) => {
          if (!active) return;
          setCountry(settings.country);
          setTestDate(settings.testDate);
          setDisplayName(settings.displayName);
          setAttempts(loadedAttempts);
          setMistakeCount(mistakes.length);
          setTip(settings.country ? ruleRepository.getRandomTip(settings.country) : null);
          setLoadError(null);
        })
        .catch(() => {
          if (active) setLoadError('Could not load saved progress from this device.');
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const stats = getProgressStats(attempts, country);
  const countryAttempts = stats.attempts;
  const answered = stats.answered;
  const accuracy = stats.accuracy;
  const readiness = countryAttempts.length > 0
    ? Math.max(0, Math.min(100, Number(accuracy) || 0))
    : 0;
  const readinessLabel =
    readiness >= 80 ? 'HIGH' : readiness >= 60 ? 'MEDIUM' : 'LOW';
  const questionCount = country ? questionRepository.getQuestionCount(country) : 0;
  const examConfig = country ? EXAM_CONFIGS[country] : null;

  function startQuiz() {
    if (country) router.push({ pathname: '/quiz', params: { country } });
  }

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <TopBar homeBrand />
      <ScreenContainer scroll>
        <View style={styles.header}>
          {testDate ? (
            <Chip variant="primaryFixed">
              {daysUntil(testDate) >= 0
                ? `Test in ${daysUntil(testDate)} days`
                : 'Your test date has passed'}
            </Chip>
          ) : null}
          <Text style={[styles.title, { color: colors.foreground }]}>
            {displayName ? `Welcome back, ${displayName}` : 'Welcome back'}
          </Text>
          {country && examConfig ? (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Target: {examConfig.passMarkPercent}% pass mark • {countryName(country)}
            </Text>
          ) : null}
        </View>

        {loadError ? <Text style={[styles.error, { color: colors.error }]}>{loadError}</Text> : null}

        <Card>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <View style={[styles.iconChip, { backgroundColor: colors.primaryFixed }]}>
                <MaterialIcons name="speed" size={20} color={colors.primaryContainer} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Exam Readiness</Text>
            </View>
            {countryAttempts.length > 0 ? <Chip variant="success">Ready for practice</Chip> : null}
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
                    {readiness}<Text style={styles.percent}>%</Text>
                  </Text>
                  <Text style={[styles.readinessDescription, { color: colors.mutedForeground }]}>
                    Estimate based on your last {countryAttempts.length} quizzes. Not a guarantee of passing.
                  </Text>
                </View>
                <View style={styles.ringColumn}>
                  <ProgressRing progress={readiness / 100} size={100}>
                    <MaterialIcons name="navigation" size={22} color={colors.primaryContainer} />
                  </ProgressRing>
                  <Text style={[styles.ringLabel, { color: colors.mutedForeground }]}>{readinessLabel}</Text>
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

        <View style={styles.section}>
          <SectionHeader title="Quick Practice Modes" action="Tap to launch" />
          <View style={styles.grid}>
            <ActionCard
              icon="bolt"
              title="Quick quiz"
              subtitle={`${questionCount} questions available`}
              colors={colors}
              onPress={startQuiz}
            />
            <ActionCard
              icon="menu-book"
              title="Practice by topic"
              subtitle="Choose a topic"
              colors={colors}
              onPress={() => router.push('/(tabs)/learn')}
            />
            <ActionCard
              icon="error-outline"
              title="My mistakes"
              subtitle={mistakeCount > 0 ? `${mistakeCount} questions to review` : 'No mistakes yet'}
              colors={colors}
              onPress={() => router.push('/(tabs)/progress')}
            />
            <ActionCard
              icon="timer"
              title="Full mock test"
              subtitle="Coming soon"
              chip="Soon"
              disabled
              colors={colors}
              onPress={() => {}}
            />
          </View>
        </View>

        {tip ? (
          <Card>
            <View style={styles.tipRow}>
              <View style={[styles.iconChip, { backgroundColor: colors.primaryFixed }]}>
                <MaterialIcons name="lightbulb-outline" size={20} color={colors.primaryContainer} />
              </View>
              <View style={styles.tipCopy}>
                <Text style={[styles.tipTitle, { color: colors.foreground }]}>Tip of the day</Text>
                <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip.tip_en}</Text>
              </View>
            </View>
          </Card>
        ) : null}

        <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
          Questions and rule cards are study drafts based on the UK Highway Code and the Ontario MTO Driver&apos;s Handbook and are not verified by any authority. Raahi is not affiliated with any government body.
        </Text>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { gap: 8 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  section: { gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconChip: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  empty: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, marginTop: 16 },
  readinessRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 },
  readinessCopy: { flex: 1, gap: 8 },
  readinessValue: { fontFamily: 'Inter_700Bold', fontSize: 42, lineHeight: 48 },
  percent: { fontSize: 20 },
  readinessDescription: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  ringColumn: { alignItems: 'center', gap: 4 },
  ringLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '48%', minHeight: 148, borderRadius: 12, padding: 14, gap: 10 },
  actionIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionCopy: { flex: 1, gap: 4 },
  actionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  actionSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  tipRow: { flexDirection: 'row', gap: 12 },
  tipCopy: { flex: 1, gap: 4 },
  tipTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  tipText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  disclaimer: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, paddingBottom: 8 },
});
