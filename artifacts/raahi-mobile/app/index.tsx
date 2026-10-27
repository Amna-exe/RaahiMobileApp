// M0-01, M0-05, M0-06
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
import {
  COUNTRY_LABELS,
  type CountryCode,
} from '@/src/data/questionRepository';
import {
  loadLastResult,
  type LastQuizResult,
} from '@/src/data/resultStorage';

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
                accessibilityLabel={`Start ${choice.title} quiz`}
                testID={`country-button-${choice.code.toLowerCase()}`}
                onPress={() =>
                  router.push({
                    pathname: '/quiz',
                    params: { country: choice.code },
                  })
                }
                style={({ pressed }) => [
                  styles.countryCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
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
