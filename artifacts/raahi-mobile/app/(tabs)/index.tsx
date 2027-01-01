// M3a-02
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { ReadinessCard } from '@/src/components/ui/ReadinessCard';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import { EXAM_CONFIGS } from '@/src/config/exams';
import { QUICK_QUIZ_SIZE } from '@/src/config/practice';
import {
  COUNTRY_LABELS,
  questionRepository,
} from '@/src/data/questionRepository';
import { loadTopicProgress } from '@/src/storage/topicProgress';
import type { TopicProgress } from '@/src/data/progressStats';
import { ruleRepository } from '@/src/data/ruleRepository';
import { loadAttempts, type ExamAttempt } from '@/src/storage/attempts';
import { loadMistakes, type Mistake } from '@/src/storage/mistakes';
import { testDateLabel } from '@/src/utils/testDate';
import { Text } from '@/src/components/ui/Text';
import { Notice } from '@/src/components/ui/Notice';
import { useTranslation } from '@/hooks/useTranslation';

function ActionCard({
  icon,
  title,
  subtitle,
  disabled,
  colors,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  subtitle: string;
  disabled?: boolean;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  // Two columns are too narrow once the phone's text size is turned well up.
  const { fontScale } = useWindowDimensions();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.actionCard,
        fontScale > 1.3 && styles.actionCardWide,
        { backgroundColor: colors.card, opacity: disabled ? 0.6 : 1 },
      ]}
    >
      <View style={[styles.actionIcon, { backgroundColor: colors.primaryFixed }]}>
        <MaterialIcons name={icon} size={22} color={colors.primaryContainer} />
      </View>
      <View style={styles.actionCopy}>
        <Text style={[styles.actionTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.actionSubtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { t, language } = useTranslation();
  const { settings, failed } = useSettings();
  const country = settings?.country ?? null;
  const [attempts, setAttempts] = useState<ExamAttempt[] | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [topics, setTopics] = useState<TopicProgress[]>([]);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([
        loadAttempts(),
        loadMistakes(country),
        country ? loadTopicProgress(country) : [],
      ])
        .then(([loadedAttempts, loadedMistakes, loadedTopics]) => {
          if (!active) return;
          setAttempts(loadedAttempts);
          setMistakes(loadedMistakes);
          setTopics(loadedTopics);
          setLoadError(false);
        })
        .catch(() => {
          if (active) setLoadError(true);
        });
      return () => {
        active = false;
      };
    }, [country]),
  );

  const mistakeCount = country ? mistakes.length : 0;
  const examConfig = country ? EXAM_CONFIGS[country] : null;
  const tip = country ? ruleRepository.getTipOfTheDay(country) : null;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safeArea, { backgroundColor: colors.surface }]}>
      <TopBar homeBrand />
      <ScreenContainer scroll>
        <View style={styles.header}>
          {settings?.testDate ? (
            <View style={styles.dateChip}>
              <Chip variant="primaryFixed">{testDateLabel(settings.testDate, t)}</Chip>
            </View>
          ) : null}
          <Text style={[styles.title, { color: colors.foreground }]}>
            {settings?.displayName ? t('Welcome back, {name}', { name: settings.displayName }) : 'Welcome back'}
          </Text>
          {country && examConfig ? (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {t('Target: {percent}% pass mark • {country}', {
                percent: examConfig.passMarkPercent,
                country: t(COUNTRY_LABELS[country]),
              })}
            </Text>
          ) : null}
        </View>

        {loadError || failed ? (
          <Notice tone="error">Could not load saved progress from this device.</Notice>
        ) : null}

        {attempts ? <ReadinessCard attempts={attempts} country={country} topics={topics} /> : null}

        <View style={styles.section}>
          <SectionHeader title="Quick Practice Modes" />
          <View style={styles.grid}>
            <ActionCard
              icon="bolt"
              title="Quick quiz"
              subtitle={country ? t('{count} random questions', { count: Math.min(QUICK_QUIZ_SIZE, questionRepository.getQuestionCount(country)) }) : 'Choose a country in Practice'}
              disabled={!country}
              colors={colors}
              onPress={() => country && router.push({ pathname: '/quiz', params: { country, mode: 'quick' } })}
            />
            <ActionCard
              icon="menu-book"
              title="Practice by topic"
              subtitle="Choose a topic"
              colors={colors}
              onPress={() => router.push({ pathname: '/learn', params: { view: 'topics' } })}
            />
            <ActionCard
              icon="error-outline"
              title="My mistakes"
              subtitle={mistakeCount > 0 ? t(mistakeCount === 1 ? '1 question to review' : '{count} questions to review', { count: mistakeCount }) : 'No mistakes yet'}
              colors={colors}
              onPress={() => router.push({ pathname: '/progress', params: { view: 'saved' } })}
            />
            <ActionCard
              icon="timer"
              title="Full mock test"
              subtitle="Exam conditions"
              disabled={!country}
              colors={colors}
              onPress={() => country && router.push({ pathname: '/mock-intro', params: { country } })}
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
                <Text style={[styles.tipText, { color: colors.mutedForeground }]}>
                  {language === 'ur' ? tip.tip_ur : tip.tip_en}
                </Text>
              </View>
            </View>
          </Card>
        ) : null}

        <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
          Questions and rule cards are study drafts based on the UK Highway Code and the Ontario MTO Driver’s Handbook and are not verified by any authority. Raahi is not affiliated with any government body.
        </Text>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { gap: 8 },
  dateChip: { flexDirection: 'row' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  section: { gap: 12 },
  iconChip: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { flexGrow: 1, flexBasis: '45%', minHeight: 148, borderRadius: 12, padding: 14, gap: 10 },
  actionCardWide: { flexBasis: '100%', minHeight: 0 },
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
