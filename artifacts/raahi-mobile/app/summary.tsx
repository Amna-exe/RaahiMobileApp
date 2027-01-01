// M0-03, M0-05, M2-04
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { parseCountry } from '@/src/data/questionRepository';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { Text } from '@/src/components/ui/Text';

export default function SummaryScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{
    country?: string;
    mode?: string;
    topic?: string;
    questionIds?: string;
    score?: string;
    total?: string;
  }>();
  const country = parseCountry(params.country);
  const score = Number(params.score);
  const total = Number(params.total);
  const validResult =
    country !== null &&
    Number.isInteger(score) &&
    Number.isInteger(total) &&
    score >= 0 &&
    total > 0 &&
    score <= total;
  // The quiz saves the result before opening this screen.
  useEffect(() => {
    if (!validResult) router.replace('/');
  }, [validResult]);

  if (!validResult || !country) return null;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.resultIcon, { backgroundColor: colors.primaryTint }]}>
          <Feather name="check" size={26} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Quiz complete</Text>
        <Text style={[styles.score, { color: colors.primary }]}>
          {score} / {total}
        </Text>
        <Text style={[styles.resultMessage, { color: colors.mutedForeground }]}>
          Your result has been saved on this device.
        </Text>

        <View style={styles.actions}>
          <PrimaryButton
            title={params.mode === 'mistakes' ? 'Review remaining mistakes' : 'Try again'}
            testID="summary-try-again"
            onPress={() =>
              router.replace({
                pathname: '/quiz',
                params: {
                  country,
                  mode: params.mode ?? 'quick',
                  ...(params.topic ? { topic: params.topic } : {}),
                  ...(params.questionIds ? { questionIds: params.questionIds } : {}),
                },
              })
            }
          />
          <PrimaryButton
            title="Back to start"
            variant="secondary"
            testID="summary-back-to-start"
            onPress={() => router.dismissTo('/')}
          />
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
  actions: { width: '100%', gap: 12, marginTop: 24 },
});
