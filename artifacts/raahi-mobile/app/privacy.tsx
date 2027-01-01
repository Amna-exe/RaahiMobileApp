import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { goBack } from '@/src/utils/navigation';
import { useColors } from '@/hooks/useColors';
import { confirm } from '@/src/utils/confirm';
import { clearAllData } from '@/src/storage/settings';

const disclaimer =
  'Questions and rule cards are study drafts based on the UK Highway Code and the Ontario MTO Driver’s Handbook and are not verified by any authority. Raahi is not affiliated with any government body.';

export default function PrivacyScreen() {
  const colors = useColors();
  const [failed, setFailed] = useState(false);

  async function deleteData() {
    const agreed = await confirm(
      'Delete all data?',
      'This removes your profile, settings, progress, mistakes, bookmarks, and saved results from this device.',
      'Delete all data',
    );
    if (!agreed) return;
    try {
      await clearAllData();
      if (router.canDismiss()) router.dismissAll();
      router.replace('/onboarding');
    } catch {
      setFailed(true);
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.icon}>
          <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Privacy and disclaimer</Text>
      </View>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.body, { color: colors.foreground }]}>
          Raahi works offline and stores your progress only on this device.
        </Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>{disclaimer}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete all my data on this device"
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
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 28 },
  card: { marginTop: 20, borderWidth: 1, borderRadius: 16, padding: 20, gap: 16 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
  deleteButton: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 24, paddingHorizontal: 16 },
  deleteText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, lineHeight: 20 },
});
