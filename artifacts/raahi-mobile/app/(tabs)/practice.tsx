// M3a-06
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { Chip } from '@/src/components/ui/Chip';
import { useColors } from '@/hooks/useColors';
import { QUICK_QUIZ_SIZE } from '@/src/config/practice';
import {
  COUNTRY_LABELS,
  questionRepository,
  type CountryCode,
} from '@/src/data/questionRepository';
import { loadBookmarks } from '@/src/storage/bookmarks';
import { loadMockMistakes } from '@/src/storage/mistakes';
import { loadSettings, saveSettings } from '@/src/storage/settings';

const countries: CountryCode[] = ['UK', 'ON'];

function PracticeCard({
  icon,
  title,
  subtitle,
  count,
  disabled = false,
  chip,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  subtitle: string;
  count?: number;
  disabled?: boolean;
  chip?: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.practiceCard,
        { backgroundColor: colors.card, opacity: disabled ? 0.6 : 1 },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.primaryFixed }]}>
        <MaterialIcons name={icon} size={22} color={colors.primaryContainer} />
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {title}
          </Text>
          {chip ? <Chip variant="secondaryFixed">{chip}</Chip> : null}
        </View>
        <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
          {subtitle}
        </Text>
        {count !== undefined ? (
          <Text style={[styles.count, { color: colors.primary }]}>
            {Number(count) || 0} questions
          </Text>
        ) : null}
      </View>
      {!disabled ? (
        <MaterialIcons name="chevron-right" size={22} color={colors.mutedForeground} />
      ) : null}
    </Pressable>
  );
}

export default function PracticeScreen() {
  const colors = useColors();
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [mistakeIds, setMistakeIds] = useState<string[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([]);
  const [countryQuestionIds, setCountryQuestionIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadSettings(), loadMockMistakes(), loadBookmarks()])
        .then(async ([settings, mistakes, bookmarks]) => {
          if (!active) return;
          setCountry(settings.country);
          setMistakeIds(
            mistakes
              .filter((mistake) => !settings.country || mistake.country === settings.country)
              .map((mistake) => mistake.questionId),
          );
          setBookmarkIds(bookmarks);
          const questions = settings.country
            ? await questionRepository.getQuestions(settings.country)
            : [];
          if (active) {
            setCountryQuestionIds(questions.map((question) => question.id));
          }
          setError(null);
        })
        .catch(() => {
          if (active) setError('Could not load practice data from this device.');
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const countryQuestionCount = country
    ? questionRepository.getQuestionCount(country)
    : 0;
  const countryBookmarks = country
    ? bookmarkIds.filter((id) => countryQuestionIds.includes(id))
    : [];
  const selectedMistakeIds = [...new Set(mistakeIds)];
  const selectedBookmarkIds = [...new Set(countryBookmarks)];

  async function selectCountry(nextCountry: CountryCode) {
    const settings = await loadSettings();
    await saveSettings({ ...settings, country: nextCountry });
    setCountry(nextCountry);
    const questions = await questionRepository.getQuestions(nextCountry);
    setCountryQuestionIds(questions.map((question) => question.id));
  }

  function startQuickQuiz() {
    if (!country) return;
    const questions = questionRepository.getQuestions(country);
    void questions.then((loadedQuestions) => {
      const shuffled = [...loadedQuestions].sort(() => Math.random() - 0.5);
      const ids = shuffled.slice(0, Math.min(QUICK_QUIZ_SIZE, shuffled.length)).map((question) => question.id);
      router.push({ pathname: '/quiz', params: { country, questionIds: ids.join(',') } });
    });
  }

  function startSavedQuiz(ids: string[]) {
    if (!country || ids.length === 0) return;
    router.push({ pathname: '/quiz', params: { country, questionIds: ids.join(',') } });
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface }]}>
      <TopBar title="Practice" showLogo />
      <ScreenContainer scroll>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.foreground }]}>Practice</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Choose how you want to practise today.
          </Text>
        </View>

        <View style={styles.countrySection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Choose country
          </Text>
          <View style={styles.countryChips}>
            {countries.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityState={{ selected: country === option }}
                onPress={() => void selectCountry(option)}
                style={[
                  styles.countryChip,
                  {
                    backgroundColor: country === option ? colors.primaryContainer : colors.card,
                    borderColor: country === option ? colors.primaryContainer : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countryText,
                    { color: country === option ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  {COUNTRY_LABELS[option]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.notice, { backgroundColor: colors.warningBackground, borderColor: colors.warning }]}>
          <MaterialIcons name="info-outline" size={20} color={colors.warning} />
          <Text style={[styles.noticeText, { color: colors.foreground }]}>
            Questions are AI-drafted samples and are not verified. Raahi is not affiliated with any government body.
          </Text>
        </View>

        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

        <PracticeCard
          icon="bolt"
          title="Quick quiz"
          subtitle={`Random questions for ${country ? COUNTRY_LABELS[country] : 'your country'}`}
          count={country ? Math.min(QUICK_QUIZ_SIZE, countryQuestionCount) : 0}
          disabled={!country}
          onPress={startQuickQuiz}
        />
        <PracticeCard
          icon="menu-book"
          title="Practice by topic"
          subtitle="Choose a topic"
          disabled={!country}
          onPress={() => router.push('/(tabs)/learn')}
        />
        <PracticeCard
          icon="error-outline"
          title="Practise my mistakes"
          subtitle={selectedMistakeIds.length === 0 ? 'No mistakes yet' : 'Review saved mistakes'}
          count={selectedMistakeIds.length}
          disabled={!country || selectedMistakeIds.length === 0}
          onPress={() => startSavedQuiz(selectedMistakeIds)}
        />
        <PracticeCard
          icon="bookmark-border"
          title="Practise my bookmarks"
          subtitle={selectedBookmarkIds.length === 0 ? 'No bookmarks yet' : 'Review saved bookmarks'}
          count={selectedBookmarkIds.length}
          disabled={!country || selectedBookmarkIds.length === 0}
          onPress={() => startSavedQuiz(selectedBookmarkIds)}
        />
        <PracticeCard
          icon="timer"
          title="Full mock test"
          subtitle="Coming soon"
          chip="Soon"
          disabled
          onPress={() => {}}
        />
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  heading: { gap: 4 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  countrySection: { gap: 10 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  countryChips: { flexDirection: 'row', gap: 8 },
  countryChip: { minHeight: 48, justifyContent: 'center', borderWidth: 1, borderRadius: 999, paddingHorizontal: 14 },
  countryText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, lineHeight: 18 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderWidth: 1, borderRadius: 12, padding: 14 },
  noticeText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  practiceCard: { minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 14 },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  cardSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  count: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 17 },
});
