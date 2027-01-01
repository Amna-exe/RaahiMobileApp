// PROF-04: Local study settings and links to privacy/help.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { LanguageToggle } from '@/components/LanguageToggle';
import { SettingsRow } from '@/src/components/ui/SettingsRow';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { useSettings } from '@/hooks/useSettings';
import { COUNTRY_LABELS } from '@/src/data/questionRepository';
import { updateSettings, type AppLanguage } from '@/src/storage/settings';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { Text } from '@/src/components/ui/Text';
import { formatDate } from '@/src/utils/formatDate';

export default function SettingsScreen() {
  const colors = useColors();
  const { settings, failed } = useSettings();
  const [saveFailed, setSaveFailed] = useState(false);
  const country = settings?.country ? COUNTRY_LABELS[settings.country] : 'Not set';
  const testDate = settings?.testDate ? formatDate(settings.testDate, settings.language) : 'Not set';

  function changeLanguage(language: AppLanguage) {
    updateSettings({ language })
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <ScreenHeader title="Settings" />
        <View style={styles.languageRow}>
          <View style={styles.copy}>
            <Text style={[styles.label, { color: colors.foreground }]}>Language</Text>
            <Text style={[styles.value, { color: colors.mutedForeground }]}>Changes the app and the questions</Text>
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
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  languageRow: { minHeight: 80, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 16 },
  copy: { flex: 1, gap: 2 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  value: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  rows: { gap: 10, marginTop: 12 },
});
