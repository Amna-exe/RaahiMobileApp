// M0-01, M0-05, M0-06, M2-02
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { EXAM_CONFIGS } from '@/src/config/exams';
import {
  COUNTRY_LABELS,
  questionRepository,
  type CountryCode,
} from '@/src/data/questionRepository';
import {
  loadLastResult,
  type LastQuizResult,
} from '@/src/data/resultStorage';

type PracticeMode = 'quiz' | 'mock';

const countryChoices: {
  code: CountryCode;
  title: string;
  subtitle: string;
}[] = [
  {
    code: 'UK',
    title: 'United Kingdom',
    subtitle: 'Theory test practice',
  },
  {
    code: 'ON',
    title: 'Ontario, Canada',
    subtitle: 'Written test practice',
  },
];

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

export default function HomeScreen() {
  const colors = useColors();
  const [lastResult, setLastResult] = useState<LastQuizResult | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | null>(
    null,
  );
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedMode, setSelectedMode] = useState<PracticeMode>('quiz');
  const topicChoices = selectedCountry
    ? ['All', ...questionRepository.getTopics(selectedCountry)]
    : [];
  const availableQuestionCount = selectedCountry
    ? questionRepository.getQuestionCount(selectedCountry)
    : 0;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadLastResult()
        .then((result) => {
          if (active) {
            setLastResult(result);
            setResultError(null);
          }
        })
        .catch(() => {
          if (active) {
            setResultError('Could not read the saved result from this device.');
          }
        });

      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Raahi</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Driving theory practice in English and Urdu
          </Text>
        </View>

        <View
          style={[
            styles.notice,
            {
              backgroundColor: colors.warningBackground,
              borderColor: colors.warning,
            },
          ]}
        >
          <Feather name="alert-triangle" size={18} color={colors.warning} />
          <Text style={[styles.noticeText, { color: colors.foreground }]}>
            Questions are AI-drafted samples and are not verified. Raahi is not
            affiliated with any government body.
          </Text>
        </View>

        <View style={styles.countrySection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Choose your country
          </Text>
          <View style={styles.countryList}>
            {countryChoices.map((choice) => (
              <Pressable
                key={choice.code}
                accessibilityRole="button"
                accessibilityState={{
                  selected: selectedCountry === choice.code,
                }}
                accessibilityLabel={`Select ${choice.title}`}
                testID={`country-button-${choice.code.toLowerCase()}`}
                onPress={() => {
                  setSelectedCountry(choice.code);
                  setSelectedTopic('All');
                  setSelectedMode('quiz');
                }}
                style={({ pressed }) => [
                  styles.countryCard,
                  {
                    backgroundColor: colors.card,
                    borderColor:
                      selectedCountry === choice.code
                        ? colors.primary
                        : colors.border,
                    opacity: pressed ? 0.76 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.countryIcon,
                    { backgroundColor: colors.primaryTint },
                  ]}
                >
                  <Feather name="map" size={20} color={colors.primary} />
                </View>
                <View style={styles.countryCopy}>
                  <Text
                    style={[styles.countryTitle, { color: colors.foreground }]}
                  >
                    {choice.title}
                  </Text>
                  <Text
                    style={[
                      styles.countrySubtitle,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {choice.subtitle}
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={colors.mutedForeground}
                />
              </Pressable>
            ))}
          </View>
        </View>

        {selectedCountry ? (
          <View style={styles.practiceSection}>
            <View style={styles.modeSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Choose a practice mode
              </Text>
              <View style={styles.modeOptions}>
                {([
                  ['quiz', 'Quiz'],
                  ['mock', 'Mock test'],
                ] as const).map(([mode, title]) => {
                  const isSelected = selectedMode === mode;
                  return (
                    <Pressable
                      key={mode}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      testID={`practice-mode-${mode}`}
                      onPress={() => setSelectedMode(mode)}
                      style={({ pressed }) => [
                        styles.modeOption,
                        {
                          backgroundColor: isSelected
                            ? colors.primaryTint
                            : colors.card,
                          borderColor: isSelected
                            ? colors.primary
                            : colors.border,
                          opacity: pressed ? 0.76 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.modeTitle,
                          {
                            color: isSelected
                              ? colors.primary
                              : colors.foreground,
                          },
                        ]}
                      >
                        {title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {selectedMode === 'mock' &&
              availableQuestionCount <
                EXAM_CONFIGS[selectedCountry].totalQuestions ? (
                <Text
                  style={[styles.availabilityNote, { color: colors.mutedForeground }]}
                >
                  Only {availableQuestionCount} questions available
                </Text>
              ) : null}
            </View>

            {selectedMode === 'quiz' ? (
              <View style={styles.topicSection}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Choose a topic
                </Text>
                <View style={styles.topicList}>
                  {topicChoices.map((topic) => {
                    const isSelected = selectedTopic === topic;
                    return (
                      <Pressable
                        key={topic}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        testID={`topic-filter-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        onPress={() => setSelectedTopic(topic)}
                        style={({ pressed }) => [
                          styles.topicChip,
                          {
                            backgroundColor: isSelected
                              ? colors.primaryTint
                              : colors.card,
                            borderColor: isSelected
                              ? colors.primary
                              : colors.border,
                            opacity: pressed ? 0.76 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.topicChipText,
                            {
                              color: isSelected
                                ? colors.primary
                                : colors.foreground,
                            },
                          ]}
                        >
                          {topic}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                selectedMode === 'mock' ? 'Start mock test' : 'Start quiz'
              }
              testID="start-practice"
              onPress={() => {
                if (selectedMode === 'mock') {
                  router.push({
                    pathname: '/mock',
                    params: { country: selectedCountry },
                  });
                  return;
                }

                router.push({
                  pathname: '/quiz',
                  params: {
                    country: selectedCountry,
                    ...(selectedTopic !== 'All' ? { topic: selectedTopic } : {}),
                  },
                });
              }}
              style={({ pressed }) => [
                styles.startButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.startButtonText,
                  { color: colors.primaryForeground },
                ]}
              >
                {selectedMode === 'mock' ? 'Start mock test' : 'Start quiz'}
              </Text>
              <Feather
                name="arrow-right"
                size={18}
                color={colors.primaryForeground}
              />
            </Pressable>
          </View>
        ) : null}

        {lastResult ? (
          <View
            style={[
              styles.lastResult,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather name="clock" size={17} color={colors.primary} />
            <Text style={[styles.lastResultText, { color: colors.foreground }]}>
              Last result: {COUNTRY_LABELS[lastResult.country]}: {lastResult.score}/
              {lastResult.total} on {formatDateTime(lastResult.savedAt)}
            </Text>
          </View>
        ) : null}
        {resultError ? (
          <Text style={[styles.errorText, { color: colors.error }]}>
            {resultError}
          </Text>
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
    paddingTop: 28,
    paddingBottom: 24,
    gap: 24,
  },
  header: { gap: 4 },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 36,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  noticeText: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  countrySection: { gap: 14 },
  sectionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
  },
  countryList: { gap: 12 },
  practiceSection: { gap: 20 },
  modeSection: { gap: 12 },
  modeOptions: { flexDirection: 'row', gap: 12 },
  modeOption: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  modeTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 22,
  },
  availabilityNote: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 17,
  },
  topicSection: { gap: 14 },
  topicList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  topicChip: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 16,
  },
  topicChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  startButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  startButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  countryCard: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  countryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryCopy: { flex: 1, gap: 3 },
  countryTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  countrySubtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  lastResult: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  lastResultText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
});
