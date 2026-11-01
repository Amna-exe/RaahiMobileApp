// PROF-03: Edit the locally saved profile settings.
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { Card } from '@/src/components/ui/Card';
import { ScreenContainer } from '@/src/components/ui/ScreenContainer';
import { PrimaryButton } from '@/src/components/ui/PrimaryButton';
import { loadSettings, saveSettings, type AppSettings } from '@/src/storage/settings';
import type { CountryCode } from '@/src/data/questionRepository';

export default function EditProfileScreen() {
  const colors = useColors();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [name, setName] = useState('');
  const [country, setCountry] = useState<CountryCode>('UK');
  const [testDate, setTestDate] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings().then((loaded) => {
      setSettings(loaded);
      setName(loaded.displayName ?? '');
      setCountry(loaded.country ?? 'UK');
      setTestDate(loaded.testDate);
    });
  }, []);

  function chooseDate(date: Date | undefined) {
    setShowPicker(false);
    if (date) setTestDate(date.toISOString());
  }

  async function save() {
    const trimmed = name.trim();
    if (trimmed.length > 30) {
      setError('Name must be 30 characters or fewer.');
      return;
    }
    if (!settings) return;
    await saveSettings({ ...settings, displayName: trimmed || undefined, country, testDate });
    router.back();
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScreenContainer scroll>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.title, { color: colors.foreground }]}>Edit profile</Text>
        </View>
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
            style={[styles.input, { backgroundColor: colors.surfaceLow, color: colors.foreground, borderColor: error ? colors.error : colors.border }]}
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
                style={[styles.countryChip, { backgroundColor: country === value ? colors.primary : colors.surfaceLow, borderColor: colors.border }]}
              >
                <Text style={{ color: country === value ? colors.primaryForeground : colors.foreground }}>
                  {value === 'UK' ? 'United Kingdom' : 'Ontario'}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
        <Card>
          <Text style={[styles.label, { color: colors.foreground }]}>Test date</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Choose test date" onPress={() => setShowPicker(true)} style={[styles.dateRow, { backgroundColor: colors.surfaceLow }]}>
            <Text style={[styles.dateText, { color: colors.foreground }]}>
              {testDate ? new Date(testDate).toLocaleDateString() : 'No date set'}
            </Text>
            <MaterialIcons name="event" size={24} color={colors.primaryContainer} />
          </Pressable>
          {showPicker ? (
            <DateTimePicker
              value={testDate ? new Date(testDate) : new Date()}
              mode="date"
              onChange={(_, date) => chooseDate(date)}
            />
          ) : null}
          <Pressable accessibilityRole="button" accessibilityLabel="Clear test date" onPress={() => { setTestDate(null); setShowPicker(false); }} style={styles.clearDate}>
            <Text style={{ color: colors.primary }}>I don’t have a date yet</Text>
          </Pressable>
        </Card>
        <PrimaryButton title="Save changes" onPress={() => void save()} />
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel profile changes" onPress={() => router.back()} style={styles.cancel}>
          <Text style={[styles.cancelText, { color: colors.foreground }]}>Cancel</Text>
        </Pressable>
      </ScreenContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 24, lineHeight: 32 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
  input: { minHeight: 52, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, marginTop: 10, fontFamily: 'Inter_400Regular', fontSize: 16 },
  error: { marginTop: 6, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  chips: { flexDirection: 'row', gap: 10, marginTop: 12 },
  countryChip: { minHeight: 48, borderWidth: 1, borderRadius: 999, justifyContent: 'center', paddingHorizontal: 18 },
  dateRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, paddingHorizontal: 14, marginTop: 10 },
  dateText: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  clearDate: { minHeight: 48, justifyContent: 'center', marginTop: 4 },
  cancel: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  cancelText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 22 },
});
