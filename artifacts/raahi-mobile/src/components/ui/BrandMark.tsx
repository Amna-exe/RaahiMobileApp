import { Image, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import headerLogo from '@/assets/images/header-logo.png';
import { Text } from '@/src/components/ui/Text';

export function BrandMark({
  size = 'sm',
  variant = 'full',
}: {
  size?: 'sm' | 'lg';
  variant?: 'full' | 'icon';
}) {
  const colors = useColors();
  const isLarge = size === 'lg';
  const iconSize = variant === 'icon' ? 28 : isLarge ? 56 : 32;

  return (
    <View
      accessibilityRole="header"
      accessibilityLabel="Raahi"
      style={styles.container}
    >
      <Image
        accessible={false}
        source={headerLogo}
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: variant === 'icon' ? 7 : 8,
        }}
      />
      {variant === 'full' ? (
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[
            styles.wordmark,
            { color: colors.foreground },
            isLarge && styles.largeWordmark,
          ]}
        >
          Raahi
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: {
    fontFamily: 'Inter_700Bold',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  largeWordmark: {
    fontSize: 32,
    lineHeight: 38,
  },
});
