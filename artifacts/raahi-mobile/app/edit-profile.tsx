// PROF-03: Edit the locally saved profile settings.
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { Card } from '@/src/components/ui/Card';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { TestDateField } from '@/src/components/ui/TestDateField';
import { goBack } from '@/src/utils/navigation';
import { loadSettings, updateSettings } from '@/src/storage/settings';
import type { CountryCode } from '@/src/data/questionRepository';

export default function EditProfileScreen() {
  const colors = useColors();
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [testDate, setTestDate] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings()
      .then((settings) => {
        setName(settings.displayName ?? '');
        setCountry(settings.country);
        setTestDate(settings.testDate);
        setLoaded(true);
      })
      .catch(() => setSaveError('Could not load your profile from this device.'));
  }, []);

  async function save() {
    const trimmed = name.trim();
    if (trimmed.length > 30) {
      setError('Name must be 30 characters or fewer.');
      return;
    }
    if (!country) {
      setSaveError('Choose a country before saving.');
      return;
    }
    if (!loaded || saving) return;
    setSaving(true);
    try {
      await updateSettings({ displayName: trimmed, country, testDate });
      goBack();
    } catch {
      setSaveError('Could not save your profile on this device. Try again.');
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Edit profile</Text>
        </View>
        {loaded ? (
          <>
            <Card>
              <Text style={[styles.label, { color: colors.foreground }]}>Name</Text>
              <TextInput
                accessibilityLabel="Display name"
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setError(null);
                }}
                maxLength={31}
                placeholder="Learner"
                placeholderTextColor={colors.mutedForeground}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceLow,
                    color: colors.foreground,
                    borderColor: error ? colors.error : colors.border,
                  },
                ]}
              />
              {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
            </Card>
            <Card>
              <Text style={[styles.label, { color: colors.foreground }]}>Country</Text>
              <View style={styles.chips}>
                {(['UK', 'ON'] as const).map((value) => (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityLabel={value === 'UK' ? 'United Kingdom' : 'Ontario'}
                    accessibilityState={{ selected: country === value }}
                    onPress={() => setCountry(value)}
                    style={[
                      styles.countryChip,
                      {
                        backgroundColor: country === value ? colors.primary : colors.surfaceLow,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: country === value ? colors.primaryForeground : colors.foreground,
                      }}
                    >
                      {value === 'UK' ? 'United Kingdom' : 'Ontario'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card>
            <Card>
              <Text style={[styles.label, { color: colors.foreground }]}>Test date</Text>
              <View style={styles.date}>
                <TestDateField value={testDate} onChange={setTestDate} />
              </View>
            </Card>
            <PrimaryButton title="Save changes" onPress={() => void save()} />
          </>
        ) : null}
        {saveError ? <Text style={[styles.error, { color: colors.error }]}>{saveError}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel profile changes" onPress={goBack} style={styles.cancel}>
          <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancel</Text>
        </Pressable>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginTop: 10,
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
  },
  error: {
    marginTop: 6,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  chips: { flexDirection: 'row', gap: 10, marginTop: 12 },
  countryChip: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 999,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  date: { marginTop: 10 },
  cancel: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  cancelText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
});
