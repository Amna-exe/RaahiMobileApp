import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { isValidTestDate } from '@/src/utils/testDate';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';
import { formatDate } from '@/src/utils/formatDate';

/** Optional test date. The picker opens from a button, so it can be reopened after cancelling. */
export function TestDateField({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
  const colors = useColors();
  const { t, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function choose(date: Date) {
    // Android shows a dialog that closes itself; iOS keeps the picker on screen.
    if (Platform.OS !== 'ios') setOpen(false);
    const next = date.toISOString();
    if (!isValidTestDate(next)) {
      setError('Choose today or a later date.');
      return;
    }
    setError(null);
    onChange(next);
  }

  const validValue = value && isValidTestDate(value) ? new Date(value) : new Date();

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Choose test date')}
        onPress={() => setOpen((current) => !current)}
        style={[styles.field, { backgroundColor: colors.surfaceLow }]}
      >
        <Text style={[styles.text, { color: colors.foreground }]}>
          {value ? formatDate(value, language) : 'No date set'}
        </Text>
        <MaterialIcons name="event" size={24} color={colors.primaryContainer} />
      </Pressable>
      {open ? (
        <DateTimePicker
          testID="test-date-picker"
          value={validValue}
          mode="date"
          minimumDate={new Date()}
          onValueChange={(_, date) => choose(date)}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Clear test date')}
        onPress={() => {
          setOpen(false);
          setError(null);
          onChange(null);
        }}
        style={styles.clear}
      >
        <Text style={[styles.text, { color: colors.primary }]}>I don’t have a date yet</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  field: { minHeight: 52, borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  text: { fontFamily: 'Inter_500Medium', fontSize: 15, lineHeight: 22 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  clear: { minHeight: 48, justifyContent: 'center' },
});
