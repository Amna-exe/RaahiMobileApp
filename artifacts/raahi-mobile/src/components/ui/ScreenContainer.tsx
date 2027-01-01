import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewProps } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface ScreenContainerProps extends ViewProps {
  children: ReactNode;
  scroll?: boolean;
}

export function ScreenContainer({
  children,
  scroll = true,
  style,
  ...props
}: ScreenContainerProps) {
  const colors = useColors();
  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {children}
    </ScrollView>
  ) : (
    children
  );

  return (
    <View
      {...props}
      style={[styles.container, { backgroundColor: colors.surface }, style]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, gap: 16, padding: 20, paddingBottom: 88 },
});
