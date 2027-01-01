// Optional AI tutor. Everything else in the app works without it.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import { useTranslation } from '@/hooks/useTranslation';
import { Card } from '@/src/components/ui/Card';
import { Notice } from '@/src/components/ui/Notice';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { SourceLine } from '@/src/components/ui/SourceLine';
import { Text } from '@/src/components/ui/Text';
import { questionRepository } from '@/src/data/questionRepository';
import {
  askTutor,
  MAX_QUESTION_LENGTH,
  tutorUrl,
  type TutorFailure,
  type TutorResult,
  type TutorTurn,
} from '@/src/tutor/client';

interface Exchange {
  question: string;
  result: TutorResult | null;
}

const FAILURES: Record<TutorFailure, string> = {
  offline: 'The tutor needs an internet connection. Check it and try again.',
  busy: 'You have asked a lot of questions. Try again later.',
  unavailable: 'The tutor could not answer this. Try again, or ask in another way.',
};

export default function TutorScreen() {
  const colors = useColors();
  const { t, language, rtl } = useTranslation();
  const { settings } = useSettings();
  const params = useLocalSearchParams<{ questionId?: string; selected?: string }>();
  const quizQuestion = params.questionId ? questionRepository.getQuestionsByIds([params.questionId])[0] : undefined;
  const country = quizQuestion?.country ?? settings?.country ?? null;
  const [message, setMessage] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const waiting = exchanges.some((exchange) => exchange.result === null);
  const sendingRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function ask(text: string) {
    const question = text.trim();
    if (!country || question.length < 2 || sendingRef.current) return;
    sendingRef.current = true;
    const history = exchanges.flatMap(({ question: earlier, result }): TutorTurn[] =>
      result?.ok && result.answer.status === 'answered'
        ? [
            { role: 'learner', text: earlier },
            { role: 'tutor', text: `${result.answer.rule} ${result.answer.explanation}`.trim() },
          ]
        : [],
    );
    setMessage('');
    setExchanges((current) => [...current, { question, result: null }]);
    const selected = Number(params.selected);
    const result = await askTutor({
      country,
      language,
      message: question,
      history,
      ...(quizQuestion ? { questionId: quizQuestion.id } : {}),
      ...(quizQuestion && params.selected && Number.isInteger(selected) ? { selectedIndex: selected } : {}),
    });
    sendingRef.current = false;
    if (mountedRef.current) {
      setExchanges((current) => current.map((item) => (item.result === null ? { ...item, result } : item)));
    }
  }

  const writtenExplanation = quizQuestion && (
    <View style={styles.part}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>Written explanation, not verified</Text>
      <Text style={[styles.body, { color: colors.foreground }]}>
        {language === 'ur' ? quizQuestion.explanation_ur : quizQuestion.explanation_en}
      </Text>
      <SourceLine reference={quizQuestion.source_ref} url={quizQuestion.source_url} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        <ScreenContainer scroll>
          <ScreenHeader title="Ask the tutor" />
          <Notice tone="warning">
            This is an AI tutor and it can be wrong. Check the source before you rely on an answer. Your questions are sent to Raahi’s server and to Anthropic, the AI provider, so leave out personal details.
          </Notice>

          {quizQuestion ? (
            <Card>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>About this question</Text>
              <Text style={[styles.body, { color: colors.foreground }]}>
                {language === 'ur' ? quizQuestion.text_ur : quizQuestion.text_en}
              </Text>
            </Card>
          ) : null}

          {!tutorUrl() ? (
            <>
              <Notice tone="error">The tutor is not available in this version of the app.</Notice>
              {writtenExplanation}
            </>
          ) : null}

          {exchanges.map(({ question, result }, index) => (
            <View key={index} style={styles.exchange}>
              <View style={[styles.question, { backgroundColor: colors.primaryTint }]}>
                <Text style={[styles.body, { color: colors.foreground }]}>{question}</Text>
              </View>
              {result === null ? (
                <View accessibilityRole="progressbar" style={styles.waiting}>
                  <ActivityIndicator color={colors.primary} />
                  <Text style={[styles.label, { color: colors.mutedForeground }]}>Checking the sources…</Text>
                </View>
              ) : !result.ok ? (
                <>
                  <Notice tone="error">{FAILURES[result.reason]}</Notice>
                  {writtenExplanation}
                </>
              ) : result.answer.status === 'no_source' ? (
                <Card>
                  <Text style={[styles.body, { color: colors.foreground }]}>
                    I have no approved source that answers this, so I will not guess. Check the official handbook.
                  </Text>
                  {writtenExplanation}
                </Card>
              ) : (
                <Card>
                  <View style={styles.part}>
                    <Text style={[styles.label, { color: colors.primary }]}>What the source says</Text>
                    <Text style={[styles.body, { color: colors.foreground }]}>{result.answer.rule}</Text>
                    {result.answer.sources.map((source) => (
                      <SourceLine key={source.title} reference={source.title} url={source.url} />
                    ))}
                  </View>
                  {result.answer.explanation ? (
                    <View style={styles.part}>
                      <Text style={[styles.label, { color: colors.mutedForeground }]}>General explanation, not a rule</Text>
                      <Text style={[styles.body, { color: colors.foreground }]}>{result.answer.explanation}</Text>
                    </View>
                  ) : null}
                </Card>
              )}
            </View>
          ))}

          {tutorUrl() && country ? (
            <View style={styles.form}>
              {quizQuestion && exchanges.length === 0 ? (
                <PrimaryButton
                  variant="secondary"
                  title="Explain the right answer"
                  onPress={() => void ask(t('Explain the right answer'))}
                />
              ) : null}
              <TextInput
                accessibilityLabel={t('Your question')}
                placeholder={t('Ask about a driving rule')}
                placeholderTextColor={colors.mutedForeground}
                value={message}
                onChangeText={setMessage}
                maxLength={MAX_QUESTION_LENGTH}
                multiline
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.foreground,
                    textAlign: rtl ? 'right' : 'left',
                  },
                ]}
              />
              <PrimaryButton
                title="Ask"
                disabled={waiting || message.trim().length < 2}
                onPress={() => void ask(message)}
              />
            </View>
          ) : null}
        </ScreenContainer>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  exchange: { gap: 12 },
  question: { borderRadius: 12, padding: 14 },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  part: { gap: 4, marginTop: 8 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 13, lineHeight: 18 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  form: { gap: 12 },
  input: { minHeight: 88, borderWidth: 1, borderRadius: 12, padding: 14, fontFamily: 'Inter_400Regular', fontSize: 16, textAlignVertical: 'top' },
});
