// PROF-02: Profile summary, progress stats, and account navigation.
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { TopBar } from '@/src/components/ui/TopBar';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { Card } from '@/src/components/ui/Card';
import { StatTile } from '@/src/components/ui/StatTile';
import { SettingsRow } from '@/src/components/ui/SettingsRow';
import { getProgressStats } from '@/src/data/progressStats';
import { loadAttempts, type ExamAttempt } from '@/src/storage/attempts';
import { useSettings } from '@/hooks/useSettings';
import { COUNTRY_LABELS } from '@/src/data/questionRepository';
import { testDateLabel } from '@/src/utils/testDate';

function initials(name?: string): string {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return words.length > 1
    ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
    : words[0]?.slice(0, 2).toUpperCase() ?? '';
}

export default function ProfileScreen() {
  const colors = useColors();
  const { settings, failed } = useSettings();
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadAttempts()
        .then((loaded) => {
          if (!active) return;
          setAttempts(loaded);
          setLoadError(false);
        })
        .catch(() => {
          if (active) setLoadError(true);
        });
      return () => {
        active = false;
      };
    }, []),
  );

  const stats = getProgressStats(attempts, settings?.country ?? null);
  const name = settings?.displayName || 'Learner';
  const countryLabel = settings?.country ? COUNTRY_LABELS[settings.country] : 'Not set';
  const languageLabel = settings?.language === 'ur' ? 'اردو' : 'English';

  return (
    <SafeAreaView edges={['bottom']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <TopBar title="Profile" showLogo />
      <ScreenContainer scroll>
        <View style={styles.heading}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryFixed }]}>
            {initials(settings?.displayName) ? (
              <Text style={[styles.initials, { color: colors.primaryContainer }]}>{initials(settings?.displayName)}</Text>
            ) : (
              <MaterialIcons name="person" size={34} color={colors.primaryContainer} />
            )}
          </View>
          <View style={styles.headingCopy}>
            <Text style={[styles.title, { color: colors.foreground }]}>{name}</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{countryLabel}</Text>
            {settings?.testDate ? (
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {testDateLabel(settings.testDate)}
              </Text>
            ) : null}
          </View>
        </View>

        {loadError || failed ? (
          <Text style={[styles.subtitle, { color: colors.error }]}>
            Could not load your saved data from this device.
          </Text>
        ) : null}

        <Card>
          <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Language</Text>
          <Text style={[styles.cardValue, { color: colors.foreground }]}>{languageLabel}</Text>
        </Card>

        <View style={styles.stats}>
          <StatTile value={stats.attempts.length} label="Attempts" />
          <StatTile value={stats.accuracy} label="Accuracy" suffix="%" />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          onPress={() => router.push('/edit-profile')}
          style={[styles.editButton, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.editButtonText, { color: colors.primaryForeground }]}>Edit profile</Text>
        </Pressable>

        <View style={styles.rows}>
          <SettingsRow icon="settings" label="Settings" onPress={() => router.push('/settings')} />
          <SettingsRow icon="privacy-tip" label="Privacy and data" onPress={() => router.push('/privacy')} />
          <SettingsRow icon="help-outline" label="Help and support" onPress={() => router.push('/help')} />
          <SettingsRow icon="info-outline" label="About" onPress={() => router.push('/about')} />
        </View>

        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          Sign-in is planned for a later milestone.
        </Text>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  headingCopy: { flex: 1, gap: 3 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  cardLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 18 },
  cardValue: { marginTop: 4, fontFamily: 'Inter_600SemiBold', fontSize: 17, lineHeight: 24 },
  stats: { flexDirection: 'row', gap: 12, marginTop: 12 },
  editButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 14, marginTop: 20 },
  editButtonText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  rows: { gap: 10, marginTop: 24 },
  note: { textAlign: 'center', fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18, marginVertical: 24 },
});
