// PROF-05: Offline FAQ for content, storage, and readiness behavior.
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { goBack } from '@/src/utils/navigation';
import { useColors } from '@/hooks/useColors';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';

const faqs = [
  ['Is the content verified?', 'No. The drafts are based on open sources and are not verified by a government authority.'],
  ['Does Raahi work offline?', 'Yes. The question bank, rules, and saved progress are available on this device.'],
  ['Where is my progress stored?', 'Your progress is stored on this device only.'],
  ['How is the readiness score calculated?', 'Readiness combines your accuracy in your last 5 attempts with how many topics you have tried. Untouched topics lower the score by up to half. It is an estimate, not a prediction of your result.'],
] as const;

export default function HelpScreen() {
  const colors = useColors();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Help and support</Text>
        </View>
        <View style={styles.items}>
          {faqs.map(([question, answer], index) => (
            <View key={question} style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={question}
                accessibilityState={{ expanded: open === index }}
                onPress={() => setOpen(open === index ? null : index)}
                style={styles.question}
              >
                <Text style={[styles.questionText, { color: colors.foreground }]}>{question}</Text>
                <MaterialIcons name={open === index ? 'expand-less' : 'expand-more'} size={24} color={colors.primaryContainer} />
              </Pressable>
              {open === index ? <Text style={[styles.answer, { color: colors.mutedForeground }]}>{answer}</Text> : null}
            </View>
          ))}
        </View>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  items: { gap: 10 },
  item: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 16 },
  question: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10 },
  questionText: { flex: 1, fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  answer: { paddingBottom: 16, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21 },
});
