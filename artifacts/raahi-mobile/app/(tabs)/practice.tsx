// M3a-06
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import { QUICK_QUIZ_SIZE } from '@/src/config/practice';
import {
  COUNTRY_LABELS,
  questionRepository,
  type CountryCode,
} from '@/src/data/questionRepository';
import type { QuizMode } from '@/src/quiz/selection';
import { loadBookmarks } from '@/src/storage/bookmarks';
import { loadMistakes, type Mistake } from '@/src/storage/mistakes';
import { updateSettings } from '@/src/storage/settings';

const countries: CountryCode[] = ['UK', 'ON'];

function PracticeCard({
  icon,
  title,
  subtitle,
  count,
  disabled = false,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  title: string;
  subtitle: string;
  count?: number;
  disabled?: boolean;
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
        </View>
        <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
          {subtitle}
        </Text>
        {count !== undefined ? (
          <Text style={[styles.count, { color: colors.primary }]}>
            {count === 1 ? '1 question' : `${count} questions`}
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
  const { settings, failed } = useSettings();
  const country = settings?.country ?? null;
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadMistakes(), loadBookmarks()])
        .then(([loadedMistakes, loadedBookmarks]) => {
          if (!active) return;
          setMistakes(loadedMistakes);
          setBookmarkIds(loadedBookmarks);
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

  const questionCount = country ? questionRepository.getQuestionCount(country) : 0;
  const inCountry = (ids: string[]) =>
    questionRepository.getQuestionsByIds(ids).filter((question) => question.country === country).length;
  const mistakeCount = inCountry(mistakes.map((mistake) => mistake.questionId));
  const bookmarkCount = inCountry(bookmarkIds);

  function selectCountry(nextCountry: CountryCode) {
    updateSettings({ country: nextCountry }).catch(() =>
      setError('Could not save your country on this device.'),
    );
  }

  function startQuiz(mode: QuizMode) {
    if (country) router.push({ pathname: '/quiz', params: { country, mode } });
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
                onPress={() => selectCountry(option)}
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

        {error || failed ? (
          <Text style={[styles.error, { color: colors.error }]}>
            {error ?? 'Could not load your settings from this device.'}
          </Text>
        ) : null}

        <PracticeCard
          icon="bolt"
          title="Quick quiz"
          subtitle={`Random questions for ${country ? COUNTRY_LABELS[country] : 'your country'}`}
          count={country ? Math.min(QUICK_QUIZ_SIZE, questionCount) : 0}
          disabled={!country}
          onPress={() => startQuiz('quick')}
        />
        <PracticeCard
          icon="menu-book"
          title="Practice by topic"
          subtitle="Choose a topic"
          disabled={!country}
          onPress={() => router.push({ pathname: '/learn', params: { view: 'topics' } })}
        />
        <PracticeCard
          icon="error-outline"
          title="Practise my mistakes"
          subtitle={mistakeCount === 0 ? 'No mistakes yet' : 'Answer one correctly to clear it from the list'}
          count={mistakeCount}
          disabled={!country || mistakeCount === 0}
          onPress={() => startQuiz('mistakes')}
        />
        <PracticeCard
          icon="bookmark-border"
          title="Practise my bookmarks"
          subtitle={bookmarkCount === 0 ? 'No bookmarks yet' : 'Review saved bookmarks'}
          count={bookmarkCount}
          disabled={!country || bookmarkCount === 0}
          onPress={() => startQuiz('bookmarks')}
        />
        <PracticeCard
          icon="timer"
          title="Full mock test"
          subtitle="Exam conditions, with answers shown at the end"
          disabled={!country}
          onPress={() => country && router.push({ pathname: '/mock-intro', params: { country } })}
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
  countryChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
