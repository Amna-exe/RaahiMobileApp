// M2-01
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

const TAB_BAR_HEIGHT = 64;

const TABS = [
  { name: 'index', title: 'Home', icon: 'home', accessibilityLabel: 'Home tab' },
  {
    name: 'learn',
    title: 'Learn',
    icon: 'menu-book',
    accessibilityLabel: 'Learn tab',
  },
  {
    name: 'practice',
    title: 'Practice',
    icon: 'fact-check',
    accessibilityLabel: 'Practice tab',
  },
  {
    name: 'progress',
    title: 'Progress',
    icon: 'query-stats',
    accessibilityLabel: 'Progress tab',
  },
  {
    name: 'profile',
    title: 'Profile',
    icon: 'person',
    accessibilityLabel: 'Profile tab',
  },
] as const;

function TabIcon({
  name,
  color,
  focused,
}: {
  name: (typeof TABS)[number]['icon'];
  color: string;
  focused: boolean;
}) {
  return (
    <View style={styles.iconColumn}>
      <MaterialIcons name={name} size={24} color={color} />
      <View
        style={[
          styles.dot,
          { backgroundColor: focused ? color : 'transparent' },
        ]}
      />
    </View>
  );
}

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryContainer,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarStyle: {
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 4,
          backgroundColor: colors.card,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.outlineVariant,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarItemStyle: {
          minWidth: 48,
          minHeight: 48,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.accessibilityLabel,
            tabBarButton: ({
              children,
              onPress,
              onLongPress,
              style,
              accessibilityState,
            }) => (
              <Pressable
                accessibilityRole="tab"
                accessibilityLabel={tab.accessibilityLabel}
                accessibilityState={accessibilityState}
                onPress={onPress}
                onLongPress={onLongPress}
                style={[style, styles.tabButton]}
              >
                {children}
              </Pressable>
            ),
            tabBarIcon: ({ color, focused }) => (
              <TabIcon
                name={tab.icon}
                color={typeof color === 'string' ? color : colors.primaryContainer}
                focused={focused}
              />
            ),
            tabBarLabel: ({ color, focused, children }) => (
              <Text
                style={[
                  styles.label,
                  {
                    color,
                    fontFamily: focused
                      ? 'Inter_600SemiBold'
                      : 'Inter_500Medium',
                  },
                ]}
              >
                {children}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconColumn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  tabButton: {
    minWidth: 48,
    minHeight: 48,
    flex: 1,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
  },
});
