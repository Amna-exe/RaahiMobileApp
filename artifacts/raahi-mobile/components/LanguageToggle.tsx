import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export type Language = 'en' | 'ur';

interface LanguageToggleProps {
  language: Language;
  onChange: (language: Language) => void;
}

const choices: { value: Language; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'ur', label: 'اردو' },
];

export function LanguageToggle({
  language,
  onChange,
}: LanguageToggleProps) {
  const colors = useColors();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.container, { backgroundColor: colors.muted }]}
    >
      {choices.map((choice) => {
        const selected = language === choice.value;
        return (
          <Pressable
            key={choice.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            testID={`language-${choice.value}`}
            onPress={() => onChange(choice.value)}
            style={[
              styles.option,
              selected && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.label,
                choice.value === 'ur' && styles.urduLabel,
                {
                  color: selected
                    ? colors.primaryForeground
                    : colors.foreground,
                },
              ]}
            >
              {choice.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    padding: 4,
  },
  option: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: 12,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },
  urduLabel: {
    fontFamily: 'NotoNastaliqUrdu_400Regular',
    fontSize: 14,
    lineHeight: 28,
  },
});
