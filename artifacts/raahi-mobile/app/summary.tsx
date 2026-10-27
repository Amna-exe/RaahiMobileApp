// M0-03, M0-05, M2-04
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import type { CountryCode } from '@/src/data/questionRepository';
import { saveLastResult } from '@/src/data/resultStorage';
import { saveAttempt } from '@/src/storage/attempts';

function parseCountry(value: string | string[] | undefined): CountryCode | null {
  if (value === 'UK' || value === 'ON') return value;
  return null;
}

export default function SummaryScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{
    country?: string | string[];
    score?: string | string[];
    total?: string | string[];
    finishedAt?: string | string[];
  }>();
  const country = parseCountry(params.country);
  const scoreValue = Array.isArray(params.score) ? params.score[0] : params.score;
  const totalValue = Array.isArray(params.total) ? params.total[0] : params.total;
  const finishedAtValue = Array.isArray(params.finishedAt)
    ? params.finishedAt[0]
    : params.finishedAt;
  const [fallbackFinishedAt] = useState(() => new Date().toISOString());
  const finishedAt =
    finishedAtValue && !Number.isNaN(Date.parse(finishedAtValue))
      ? finishedAtValue
      : fallbackFinishedAt;
  const score = Number(scoreValue);
  const total = Number(totalValue);
  const validResult =
    country !== null &&
    Number.isInteger(score) &&
    Number.isInteger(total) &&
    score >= 0 &&
    total > 0 &&
    score <= total;
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!validResult || !country) {
      router.replace('/');
      return;
    }

    let active = true;
    Promise.all([
      saveLastResult({
        country,
        score,
        total,
        savedAt: finishedAt,
      }),
      saveAttempt({
        country,
        score,
        total,
        finishedAt,
        type: 'quiz',
      }),
    ])
      .then(() => {
        if (active) {
          setSaved(true);
          setSaveError(null);
        }
      })
      .catch(() => {
        if (active) {
          setSaveError('Your result could not be saved on this device.');
        }
      });

    return () => {
      active = false;
    };
  }, [country, finishedAt, score, total, validResult]);

  if (!validResult || !country) return null;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.content}>
        <View
          style={[styles.resultIcon, { backgroundColor: colors.primaryTint }]}
        >
          <Feather name="check" size={26} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Quiz complete
        </Text>
        <Text style={[styles.score, { color: colors.primary }]}>
          {score} / {total}
        </Text>
        <Text style={[styles.resultMessage, { color: colors.mutedForeground }]}>
          {saved
            ? 'Your result has been saved on this device.'
            : saveError
              ? 'Your result has not been saved.'
              : 'Saving your result…'}
        </Text>
        {saveError ? (
          <Text style={[styles.saveError, { color: colors.error }]}>
            {saveError}
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            testID="summary-try-again"
            onPress={() =>
              router.replace({ pathname: '/quiz', params: { country } })
            }
            style={({ pressed }) => [
              styles.primaryButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.primaryButtonText,
                { color: colors.primaryForeground },
              ]}
            >
              Try again
            </Text>
            <Feather
              name="rotate-ccw"
              size={18}
              color={colors.primaryForeground}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="summary-back-to-start"
            onPress={() => router.dismissTo('/')}
            style={({ pressed }) => [
              styles.secondaryButton,
              {
                borderColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              },
            ]}
          >
            <Text
              style={[styles.secondaryButtonText, { color: colors.foreground }]}
            >
              Back to start
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 12,
  },
  resultIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    marginBottom: 8,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 36,
    textAlign: 'center',
  },
  score: {
    fontFamily: 'Inter_700Bold',
    fontSize: 48,
    lineHeight: 58,
    marginVertical: 4,
  },
  resultMessage: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  saveError: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  actions: { width: '100%', gap: 12, marginTop: 24 },
  primaryButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  primaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
  secondaryButton: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
  },
});
