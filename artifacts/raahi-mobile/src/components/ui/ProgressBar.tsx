import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function ProgressBar({ progress, color }: { progress: number; color?: string }) {
  const colors = useColors();
  const value = Math.max(0, Math.min(1, Number(progress) || 0));
  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceContainer }]}>
      <View style={[styles.fill, { width: `${value * 100}%`, backgroundColor: color ?? colors.primaryContainer }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, width: '100%', overflow: 'hidden', borderRadius: 999 },
  fill: { height: '100%', borderRadius: 999 },
});
