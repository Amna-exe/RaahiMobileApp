import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { QuizQuestion } from '@/src/data/questionRepository';
import type { AppLanguage } from '@/src/storage/settings';
import { Card } from './Card';
import { PrimaryButton } from './PrimaryButton';

/** A list of saved questions that can be opened, practised or removed. */
export function SavedQuestions({
  title,
  emptyText,
  hint,
  practiseLabel,
  removeLabel,
  questions,
  language,
  onOpen,
  onPractise,
  onRemove,
}: {
  title: string;
  emptyText: string;
  hint?: string;
  practiseLabel: string;
  removeLabel: string;
  questions: QuizQuestion[];
  language: AppLanguage;
  onOpen: (question: QuizQuestion) => void;
  onPractise: () => void;
  onRemove: (question: QuizQuestion) => void;
}) {
  const colors = useColors();
  return (
    <Card>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>
        {`${title} (${questions.length})`}
      </Text>
      {questions.length === 0 ? (
        <Text style={[styles.note, { color: colors.mutedForeground }]}>{emptyText}</Text>
      ) : (
        <>
          {hint ? <Text style={[styles.note, { color: colors.mutedForeground }]}>{hint}</Text> : null}
          <View style={styles.practise}>
            <PrimaryButton title={practiseLabel} onPress={onPractise} />
          </View>
          {questions.map((question) => {
            const text = language === 'ur' ? question.text_ur : question.text_en;
            return (
              <View key={question.id} style={[styles.row, { borderTopColor: colors.border }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open question: ${text}`}
                  onPress={() => onOpen(question)}
                  style={styles.copy}
                >
                  <Text style={[styles.topic, { color: colors.primary }]}>{question.topic}</Text>
                  <Text style={[styles.text, language === 'ur' && styles.urdu, { color: colors.foreground }]}>
                    {text}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${removeLabel}: ${text}`}
                  onPress={() => onRemove(question)}
                  style={styles.remove}
                >
                  <MaterialIcons name="delete-outline" size={22} color={colors.mutedForeground} />
                </Pressable>
              </View>
            );
          })}
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 18, lineHeight: 26 },
  note: { marginTop: 8, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  practise: { marginVertical: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, borderTopWidth: StyleSheet.hairlineWidth },
  copy: { flex: 1, minHeight: 56, justifyContent: 'center', paddingVertical: 10, gap: 2 },
  topic: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 17 },
  text: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  urdu: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 16, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' },
  remove: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
