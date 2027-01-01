import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { Text } from '@/src/components/ui/Text';

export default function AboutScreen() {
  const colors = useColors();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="About Raahi" />
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.primaryContainer }]}>Raahi</Text>
        <Text style={[styles.body, { color: colors.foreground }]}>Version 0.4 prototype</Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          Driving theory practice in English and Urdu.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20 },
  card: { marginTop: 20, borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
  heading: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
});
