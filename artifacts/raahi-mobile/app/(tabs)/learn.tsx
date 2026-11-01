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
import { router, useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { ProgressBar } from '@/src/components/ui/ProgressBar';
import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import { useColors } from '@/hooks/useColors';
import {
  COUNTRY_LABELS,
  questionRepository,
  type CountryCode,
} from '@/src/data/questionRepository';
import { ruleRepository } from '@/src/data/ruleRepository';
import { LanguageToggle, type Language } from '@/components/LanguageToggle';
import {
  loadSettings,
  saveSettings,
} from '@/src/storage/settings';

type LearnView = 'topics' | 'rules';

interface TopicCardProps {
  topic: string;
  questionCount: number;
  status?: string;
  progress?: number;
  onPress: () => void;
}

function TopicCard({
  topic,
  questionCount,
  status = 'Not started',
  progress = 0,
  onPress,
}: TopicCardProps) {
  const colors = useColors();
  const safeProgress = Math.max(0, Math.min(100, Number(progress) || 0));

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
              {Number(questionCount) || 0} questions
            </Text>
          </View>
          <Text style={[styles.topicTitle, { color: colors.foreground }]}>
            {topic}
          </Text>
        </View>
        <Chip variant={safeProgress > 0 ? 'primaryFixed' : 'neutral'}>
          {safeProgress}%
        </Chip>
      </View>
      <ProgressBar progress={safeProgress / 100} />
    </Pressable>
  );
}

export default function LearnScreen() {
  const colors = useColors();
  const [view, setView] = useState<LearnView>('topics');
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [query, setQuery] = useState('');
  const [topicCounts, setTopicCounts] = useState<Record<string, number>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadSettings()
        .then(async (settings) => {
          if (!active) return;
          setCountry(settings.country);
          setLanguage(settings.language);
          if (!settings.country) return;

          const topics = questionRepository.getTopics(settings.country);
          const counts = await Promise.all(
            topics.map(async (topic) => [
              topic,
              (await questionRepository.getQuestions(settings.country as CountryCode, topic)).length,
            ] as const),
          );
          if (active) {
            setTopicCounts(Object.fromEntries(counts));
            setLoadError(null);
          }
        })
        .catch(() => {
          if (active) setLoadError('Could not load learning content from this device.');
        });

      return () => {
        active = false;
      };
    }, []),
  );

  const topics = country ? questionRepository.getTopics(country) : [];
  const filteredTopics = topics.filter((topic) =>
    topic.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const totalQuestions = country ? questionRepository.getQuestionCount(country) : 0;
  const rules = country ? ruleRepository.getRules(country) : [];

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    void loadSettings().then((settings) =>
      saveSettings({ ...settings, language: nextLanguage }),
    );
  }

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
          onChange={setView}
          labels={{ topics: 'Topics', rules: 'Pakistan vs Local rules' }}
        />

        {loadError ? (
          <Text style={[styles.error, { color: colors.error }]}>{loadError}</Text>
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
                Choose a topic to start a focused quiz.
              </Text>
            </Card>

            {filteredTopics.length === 0 ? (
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                {topics.length === 0 ? 'No topics are available yet.' : 'No topics match your search.'}
              </Text>
            ) : (
              filteredTopics.map((topic) => (
                <TopicCard
                  key={topic}
                  topic={topic}
                  questionCount={topicCounts[topic] ?? 0}
                  onPress={() =>
                    country &&
                    router.push({ pathname: '/quiz', params: { country, topic } })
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
              <LanguageToggle language={language} onChange={changeLanguage} />
            </View>
            {rules.length === 0 ? (
              <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                No rules are available yet.
              </Text>
            ) : (
              rules.map((rule) => (
                <Card key={rule.id}>
                  <View style={styles.ruleHeader}>
                    <Chip variant="primaryFixed">{rule.topic}</Chip>
                    <Text style={[styles.ruleSource, { color: colors.mutedForeground }]}>
                      {rule.source_ref}
                    </Text>
                  </View>
                  <Text style={[styles.ruleLabel, { color: colors.foreground }]}>
                    {language === 'ur' ? 'مقامی قاعدہ' : 'Local rule'}
                  </Text>
                  <Text
                    style={[
                      styles.ruleText,
                      { color: colors.foreground },
                      language === 'ur' && styles.urdu,
                    ]}
                  >
                    {language === 'ur' ? rule.tip_ur : rule.tip_en}
                  </Text>
                </Card>
              ))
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
  ruleHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  ruleSource: { flex: 1, textAlign: 'right', fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
  ruleLabel: { marginTop: 16, fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  ruleText: { marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  urdu: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 18, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl' },
});
