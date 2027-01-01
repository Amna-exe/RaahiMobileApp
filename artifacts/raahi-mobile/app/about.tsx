import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { goBack } from '@/src/utils/navigation';
import { useColors } from '@/hooks/useColors';

export default function AboutScreen() {
  const colors = useColors();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={goBack} style={styles.icon}>
          <MaterialIcons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>About Raahi</Text>
      </View>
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
  header: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 28 },
  card: { marginTop: 20, borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
  heading: { fontFamily: 'Inter_700Bold', fontSize: 28, lineHeight: 36 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24 },
});
