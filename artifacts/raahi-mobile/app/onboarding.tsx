// M3-02
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';
import { saveSettings, type AppLanguage } from '@/src/storage/settings';
import type { CountryCode } from '@/src/data/questionRepository';

const countries: { code: CountryCode; title: string; subtitle: string }[] = [
  { code: 'UK', title: 'United Kingdom', subtitle: 'Theory test practice' },
  { code: 'ON', title: 'Ontario, Canada', subtitle: 'Written test practice' },
];

export default function OnboardingScreen() {
  const colors = useColors();
  const [step, setStep] = useState(0);
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [testDate, setTestDate] = useState<Date | null>(null);
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [saving, setSaving] = useState(false);

  async function finish() {
    setSaving(true);
    try {
      await saveSettings({
        country,
        testDate: testDate?.toISOString() ?? null,
        language,
        onboarded: true,
      });
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  }

  function next() {
    if (step === 2) {
      void finish();
    } else {
      setStep((current) => current + 1);
    }
  }

  async function skip() {
    setSaving(true);
    try {
      await saveSettings({ country, testDate: null, language, onboarded: true });
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.top}>
        <View style={styles.dots}>
          {[0, 1, 2].map((dot) => (
            <View
              key={dot}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    dot === step ? colors.primaryContainer : colors.outlineVariant,
                },
              ]}
            />
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => void skip()} disabled={saving}>
          <Text style={[styles.skip, { color: colors.primary }]}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={[styles.stepIcon, { backgroundColor: colors.primaryTint }]}>
          <MaterialIcons
            name={step === 0 ? 'location-on' : step === 1 ? 'event' : 'translate'}
            size={28}
            color={colors.primaryContainer}
          />
        </View>
        {step === 0 ? (
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Where are you taking your test?
            </Text>
            <View style={styles.options}>
              {countries.map((choice) => {
                const selected = country === choice.code;
                return (
                  <Pressable
                    key={choice.code}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setCountry(choice.code)}
                    style={[
                      styles.card,
                      {
                        backgroundColor: colors.card,
                        borderColor: selected ? colors.primaryContainer : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.cardCopy}>
                      <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                        {choice.title}
                      </Text>
                      <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
                        {choice.subtitle}
                      </Text>
                    </View>
                    {selected ? (
                      <MaterialIcons name="check-circle" size={24} color={colors.primaryContainer} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : step === 1 ? (
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>When is your test?</Text>
            <DateTimePicker
              value={testDate ?? new Date()}
              mode="date"
              onChange={(_, date) => {
                if (date) setTestDate(date);
              }}
            />
            <Pressable onPress={() => setTestDate(null)} accessibilityRole="button">
              <Text style={[styles.link, { color: colors.primary }]}>I don't have a date yet</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>Choose your language</Text>
            <View style={styles.options}>
              {([
                ['en', 'English'],
                ['ur', 'اردو'],
              ] as const).map(([value, label]) => {
                const selected = language === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setLanguage(value)}
                    style={[
                      styles.languageCard,
                      {
                        backgroundColor: selected ? colors.primaryTint : colors.card,
                        borderColor: selected ? colors.primaryContainer : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.cardTitle,
                        value === 'ur' && styles.urdu,
                        { color: selected ? colors.primaryContainer : colors.foreground },
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.description, { color: colors.mutedForeground }]}>
              This sets the language of questions and explanations. You can change it any time.
            </Text>
          </>
        )}
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setStep((current) => Math.max(0, current - 1))}
          disabled={step === 0 || saving}
          style={styles.back}
        >
          <Text style={[styles.backText, { color: step === 0 ? colors.mutedForeground : colors.primary }]}>
            Back
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={next}
          disabled={saving || (step === 0 && !country)}
          style={[styles.next, { backgroundColor: colors.primaryContainer }]}
        >
          <Text style={[styles.nextText, { color: colors.primaryForeground }]}>
            {step === 2 ? 'Get started' : 'Next'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  skip: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  content: { flex: 1, justifyContent: 'center', gap: 24 },
  stepIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  options: { gap: 12 },
  card: { minHeight: 88, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, padding: 16 },
  cardCopy: { flex: 1, gap: 4 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  cardSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  languageCard: { minHeight: 64, justifyContent: 'center', borderWidth: 1, borderRadius: 16, padding: 16 },
  urdu: { fontFamily: 'NotoNastaliqUrdu_400Regular', fontSize: 18, lineHeight: 36 },
  link: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  back: { minHeight: 52, justifyContent: 'center', paddingHorizontal: 12 },
  backText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
  next: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  nextText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, lineHeight: 24 },
});
