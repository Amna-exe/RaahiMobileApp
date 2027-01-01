// PROF-04: Local study settings and links to privacy/help.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SettingsRow } from '@/src/components/ui/SettingsRow';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { useSettings } from '@/hooks/useSettings';
import { COUNTRY_LABELS } from '@/src/data/questionRepository';
import { updateSettings, type AppLanguage } from '@/src/storage/settings';
import { goBack } from '@/src/utils/navigation';

export default function SettingsScreen() {
  const colors = useColors();
  const { settings, failed } = useSettings();
  const [saveFailed, setSaveFailed] = useState(false);
  const country = settings?.country ? COUNTRY_LABELS[settings.country] : 'Not set';
  const testDate = settings?.testDate ? new Date(settings.testDate).toLocaleDateString() : 'Not set';

  function changeLanguage(language: AppLanguage) {
    updateSettings({ language })
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
        <View style={styles.languageRow}>
          <View style={styles.copy}>
            <Text style={[styles.label, { color: colors.foreground }]}>Default question language</Text>
            <Text style={[styles.value, { color: colors.mutedForeground }]}>Choose the explanation language</Text>
          </View>
          <LanguageToggle language={settings?.language ?? 'en'} onChange={changeLanguage} />
        </View>
        {failed || saveFailed ? (
          <Text style={[styles.value, { color: colors.error }]}>
            {failed ? 'Could not load your settings from this device.' : 'Could not save this change on your device.'}
          </Text>
        ) : null}
        <View style={styles.rows}>
          <SettingsRow icon="public" label="Country" value={country} onPress={() => router.push('/edit-profile')} />
          <SettingsRow icon="event" label="Test date" value={testDate} onPress={() => router.push('/edit-profile')} />
          <SettingsRow icon="privacy-tip" label="Privacy and data" onPress={() => router.push('/privacy')} />
          <SettingsRow icon="help-outline" label="Help and support" onPress={() => router.push('/help')} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.back}>
          <Text style={[styles.backText, { color: colors.primary }]}>Back</Text>
        </Pressable>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26, lineHeight: 34, marginBottom: 20 },
  languageRow: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 16, backgroundColor: 'transparent' },
  copy: { flex: 1, gap: 2 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  value: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  rows: { gap: 10, marginTop: 12 },
  back: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  backText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
});
