import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { confirm } from '@/src/utils/confirm';
import { clearAllData } from '@/src/storage/settings';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { tutorUrl } from '@/src/tutor/client';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';

const disclaimer =
  'Questions and rule cards are study drafts based on the UK Highway Code and the Ontario MTO Driver’s Handbook and are not verified by any authority. Raahi is not affiliated with any government body.';

export default function PrivacyScreen() {
  const colors = useColors();
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);

  async function deleteData() {
    const agreed = await confirm(
      t('Delete all data?'),
      t('This removes your profile, settings, progress, mistakes, bookmarks, and saved results from this device.'),
      t('Delete all data'),
      t('Cancel'),
    );
    if (!agreed) return;
    try {
      await clearAllData();
      if (router.canDismiss()) router.dismissAll();
      // The root layout opens onboarding once the saved country is gone.
    } catch {
      setFailed(true);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Privacy and disclaimer" />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Raahi works offline and stores your progress only on this device.
        </Text>
        {tutorUrl() ? (
          <Text style={[styles.body, { color: colors.foreground }]}>
            If you use the AI tutor, your questions are sent to Raahi’s server and to Anthropic, the AI provider. Your name, test date and results are not sent. The app does not save the chat.
          </Text>
        ) : null}
        <Text style={[styles.body, { color: colors.mutedForeground }]}>{disclaimer}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Delete all my data on this device')}
        onPress={() => void deleteData()}
        style={[styles.deleteButton, { backgroundColor: colors.destructive }]}
      >
        <Text style={[styles.deleteText, { color: colors.destructiveForeground }]}>
          Delete all my data on this device
        </Text>
      </Pressable>
      {failed ? (
        <Text style={[styles.body, { color: colors.error }]}>Could not delete your data. Try again.</Text>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  card: { marginTop: 20, borderWidth: 1, borderRadius: 16, padding: 20, gap: 16 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  deleteButton: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 24, paddingHorizontal: 16, paddingVertical: 8 },
  deleteText: { textAlign: 'center', fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
});
