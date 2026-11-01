import { ReactNode } from 'react';
import Svg, { Circle } from 'react-native-svg';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function ProgressRing({ progress, size = 96, children }: { progress: number; size?: number; children?: ReactNode }) {
  const colors = useColors();
  const numericSize = Number(size) || 0;
  const strokeWidth = 8;
  const radius = Math.max(0, (numericSize - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const value = Math.max(0, Math.min(1, Number(progress) || 0));
  return (
    <View style={{ width: numericSize, height: numericSize }}>
      <Svg width={numericSize} height={numericSize} viewBox={`0 0 ${numericSize} ${numericSize}`} rotation={-90}>
        <Circle cx={numericSize / 2} cy={numericSize / 2} r={radius} stroke={colors.surfaceContainer} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={numericSize / 2}
          cy={numericSize / 2}
          r={radius}
          stroke={colors.primaryContainer}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={[circumference, circumference]}
          strokeDashoffset={circumference * (1 - value)}
          fill="none"
        />
      </Svg>
      <View style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
