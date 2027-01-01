// M3a-04
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { RuleCard } from '@/src/components/ui/RuleCard';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import {
  COUNTRY_LABELS,
  questionRepository,
} from '@/src/data/questionRepository';
import { getTopicProgress, type TopicProgress } from '@/src/data/progressStats';
import { ruleRepository } from '@/src/data/ruleRepository';
import { LanguageToggle } from '@/components/LanguageToggle';
import { loadAttempts } from '@/src/storage/attempts';
import { updateSettings } from '@/src/storage/settings';

type LearnView = 'topics' | 'rules';

interface TopicCardProps {
  progress: TopicProgress;
  onPress: () => void;
}

function TopicCard({ progress, onPress }: TopicCardProps) {
  const colors = useColors();
  const { topic, questionCount, percent, status } = progress;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Start ${topic} quiz`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.topicCard,
        { backgroundColor: colors.card, opacity: pressed ? 0.78 : 1 },
      ]}
    >
      <View style={styles.topicHeader}>
        <View style={[styles.topicIcon, { backgroundColor: colors.primaryFixed }]}>
          <MaterialIcons name="menu-book" size={22} color={colors.primaryContainer} />
        </View>
        <View style={styles.topicCopy}>
          <View style={styles.topicMeta}>
            <Text style={[styles.status, { color: colors.primary }]}>
              {status}
            </Text>
            <Text style={[styles.count, { color: colors.mutedForeground }]}>
              {questionCount === 1 ? '1 question' : `${questionCount} questions`}
            </Text>
          </View>
          <Text style={[styles.topicTitle, { color: colors.foreground }]}>
            {topic}
          </Text>
        </View>
        <Chip variant={percent > 0 ? 'primaryFixed' : 'neutral'}>
          {percent}%
        </Chip>
      </View>
      <ProgressBar progress={percent / 100} />
    </Pressable>
  );
}

export default function LearnScreen() {
  const colors = useColors();
  const view: LearnView =
    useLocalSearchParams<{ view?: string }>().view === 'rules' ? 'rules' : 'topics';
  const { settings, failed } = useSettings();
  const country = settings?.country ?? null;
  const language = settings?.language ?? 'en';
  const [query, setQuery] = useState('');
  const [topics, setTopics] = useState<TopicProgress[]>([]);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!country) return;
      let active = true;
      Promise.all([loadAttempts(), questionRepository.getQuestions(country)])
        .then(([attempts, bank]) => {
          if (!active) return;
          setTopics(getTopicProgress(attempts, bank));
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

  const filteredTopics = topics.filter(({ topic }) =>
    topic.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const totalQuestions = country ? questionRepository.getQuestionCount(country) : 0;
  const rules = country ? ruleRepository.getRules(country) : [];

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface }]}>
      <TopBar title="Learn" showLogo />
      <ScreenContainer scroll>
        <View style={styles.heading}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>
            {country ? COUNTRY_LABELS[country].toUpperCase() : 'LEARN'}
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Learn</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Study topics and compare Pakistan with local rules.
          </Text>
        </View>

        <SegmentedControl
          options={['topics', 'rules'] as const}
          value={view}
          onChange={(next) => router.setParams({ view: next })}
          labels={{ topics: 'Topics', rules: 'Pakistan vs Local rules' }}
        />

        {loadError || failed ? (
          <Text style={[styles.error, { color: colors.error }]}>
            Could not load learning content from this device.
          </Text>
        ) : null}

        {view === 'topics' ? (
          <>
            <View style={[styles.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MaterialIcons name="search" size={22} color={colors.mutedForeground} />
              <TextInput
                accessibilityLabel="Search topics"
                placeholder="Search topics..."
                placeholderTextColor={colors.mutedForeground}
                value={query}
                onChangeText={setQuery}
                style={[styles.searchInput, { color: colors.foreground }]}
              />
            </View>

            <Card>
              <Text style={[styles.summaryTitle, { color: colors.foreground }]}>
                {topics.length} topics · {totalQuestions} questions
              </Text>
              <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
                Choose a topic to start a focused quiz. A topic counts as mastered when your latest answers are right for at least 80% of its questions.
              </Text>
            </Card>

            {filteredTopics.length === 0 ? (
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                {topics.length === 0 ? 'No topics are available yet.' : 'No topics match your search.'}
              </Text>
            ) : (
              filteredTopics.map((progress) => (
                <TopicCard
                  key={progress.topic}
                  progress={progress}
                  onPress={() =>
                    country &&
                    router.push({ pathname: '/quiz', params: { country, mode: 'topic', topic: progress.topic } })
                  }
                />
              ))
            )}
          </>
        ) : (
          <>
            <View style={styles.ruleToolbar}>
              <Text style={[styles.ruleHeading, { color: colors.foreground }]}>
                Pakistan vs Local rules
              </Text>
              <LanguageToggle language={language} onChange={(next) => void updateSettings({ language: next }).catch(() => setLoadError(true))} />
            </View>
            {rules.length === 0 ? (
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                No rules are available yet.
              </Text>
            ) : (
              rules.map((rule) => <RuleCard key={rule.id} rule={rule} language={language} />)
            )}
          </>
        )}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heading: { gap: 4 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 12, lineHeight: 16, letterSpacing: 0.8 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  search: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  summaryTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  summaryText: { marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  empty: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, paddingVertical: 16 },
  topicCard: { borderRadius: 12, padding: 16, gap: 14, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 },
  topicHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topicIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  topicCopy: { flex: 1, gap: 4 },
  topicMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  status: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
  count: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 16 },
  topicTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17, lineHeight: 24 },
  ruleToolbar: { gap: 12 },
  ruleHeading: { fontFamily: 'Inter_600SemiBold', fontSize: 20, lineHeight: 28 },
});
