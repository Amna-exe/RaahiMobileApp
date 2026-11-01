import { ReactNode } from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { useColors } from '@/hooks/useColors';

export function Card({ children, style, ...props }: ViewProps & { children: ReactNode }) {
  const colors = useColors();
  return (
    <View
      {...props}
      style={[
        styles.card,
        { backgroundColor: colors.card, shadowColor: colors.foreground },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});
