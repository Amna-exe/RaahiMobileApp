import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import { SidePanel } from '@/components/SidePanel';
import { updateSettings } from '@/src/storage/settings';
import { SegmentedControl } from './SegmentedControl';
import { BrandMark } from './BrandMark';

function LogoMark({ color, foreground }: { color: string; foreground: string }) {
  return (
    <Svg width={32} height={32} viewBox="0 0 32 32">
      <Circle cx="16" cy="16" r="15" fill={color} />
      <Path d="M10 22V10h7a5 5 0 0 1 0 10h-3v2h-4Zm4-6h3a1 1 0 0 0 0-2h-3v2Z" fill={foreground} />
    </Svg>
  );
}

export function TopBar({
  homeBrand = false,
  title,
  showLogo = false,
}: {
  homeBrand?: boolean;
  title?: string;
  showLogo?: boolean;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const [panelVisible, setPanelVisible] = useState(false);

  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.card }}>
      <View style={styles.row}>
        {homeBrand ? (
          <BrandMark />
        ) : showLogo ? (
          <View style={styles.titleBrand}>
            <BrandMark variant="icon" />
            <Text style={[styles.screenTitle, { color: colors.foreground }]}>
              {title}
            </Text>
          </View>
        ) : (
          <>
            <LogoMark color={colors.primaryContainer} foreground={colors.primaryForeground} />
            <Text style={[styles.wordmark, { color: colors.primaryContainer }]}>Raahi</Text>
          </>
        )}
        <View style={styles.spacer} />
        <SegmentedControl
          options={['en', 'ur'] as const}
          value={settings?.language ?? 'en'}
          onChange={(language) => void updateSettings({ language }).catch(() => undefined)}
          labels={{ en: 'EN', ur: 'اردو' }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile menu"
          style={[styles.avatar, { backgroundColor: colors.primaryFixed }]}
          onPress={() => setPanelVisible(true)}
        >
          <MaterialIcons name="person" size={20} color={colors.primaryContainer} />
        </Pressable>
      </View>
      <SidePanel visible={panelVisible} onClose={() => setPanelVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 },
  wordmark: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 28 },
  titleBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  screenTitle: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 28 },
  spacer: { flex: 1 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
