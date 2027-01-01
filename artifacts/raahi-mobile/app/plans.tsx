import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { Notice } from '@/src/components/ui/Notice';
import { ScreenHeader } from '@/src/components/ui/ScreenHeader';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { Text } from '@/src/components/ui/Text';
import { PLANS, type Plan } from '@/src/plans/plans';

/** Shows what is free and what is planned. It sells nothing, so it has no buy button. */
export default function PlansScreen() {
  const colors = useColors();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Plans" />
        <Notice tone="warning">
          Everything in Raahi is free today. Nothing can be bought in this version, and no payment details are asked for.
        </Notice>
        {PLANS.map((plan) => (
          <PlanCard key={plan.name} plan={plan} />
        ))}
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          The extra is optional. Everything that is free now stays free. The price is not decided.
        </Text>
        <Text style={[styles.body, { color: colors.mutedForeground }]}>
          Raahi will not charge for road safety content that has not been checked by a qualified person.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const colors = useColors();
  const accent = plan.available ? colors.primary : colors.mutedForeground;
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: plan.available ? colors.primary : colors.border },
      ]}
    >
      <SectionHeader title={plan.name} />
      <View style={[styles.badge, { borderColor: accent }]}>
        <Text style={[styles.badgeText, { color: accent }]}>
          {plan.available ? 'Available now' : 'Planned, not on sale'}
        </Text>
      </View>
      {plan.features.map((feature) => (
        <View key={feature} style={styles.feature}>
          <MaterialIcons name={plan.available ? 'check-circle' : 'schedule'} size={20} color={accent} />
          <Text style={[styles.featureText, { color: colors.foreground }]}>{feature}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  card: { borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 17 },
  feature: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  featureText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 },
  body: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
});
