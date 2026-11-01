import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { loadBookmarks } from '@/src/storage/bookmarks';
import { loadMockMistakes } from '@/src/storage/mistakes';
import {
  loadSettings,
  saveSettings,
  type AppLanguage,
  type AppSettings,
} from '@/src/storage/settings';

const PANEL_WIDTH = Math.min(Dimensions.get('window').width * 0.8, 320);

interface SidePanelProps {
  visible: boolean;
  onClose: () => void;
}

export function SidePanel({ visible, onClose }: SidePanelProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const translateX = useRef(new Animated.Value(-PANEL_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [editingDate, setEditingDate] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    Promise.all([loadSettings(), loadMockMistakes(), loadBookmarks()])
      .then(([loadedSettings, mistakes, bookmarks]) => {
        setSettings(loadedSettings);
        setMistakeCount(mistakes.length);
        setBookmarkCount(bookmarks.length);
        setStorageError(null);
      })
      .catch(() => {
        setStorageError('Could not load saved menu settings.');
      });
  }, [backdropOpacity, translateX, visible]);

  function close() {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: -PANEL_WIDTH,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) onClose();
    });
  }

  function navigate(path: 'learn' | 'progress' | 'about' | 'privacy' | 'settings' | 'help' | 'profile') {
    close();
    if (path === 'learn') router.push('/(tabs)/learn');
    if (path === 'progress') router.push('/(tabs)/progress');
    if (path === 'about') router.push('../about');
    if (path === 'privacy') router.push('../privacy');
    if (path === 'settings') router.push('../settings');
    if (path === 'help') router.push('../help');
    if (path === 'profile') router.push('/(tabs)/profile');
  }

  async function updateSettings(next: Partial<AppSettings>) {
    if (!settings) return;
    const updated = { ...settings, ...next };
    await saveSettings(updated);
    setSettings(updated);
  }

  const selectedDate = settings?.testDate ? new Date(settings.testDate) : new Date();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View style={styles.modal}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          style={styles.backdropPressable}
          onPress={close}
        >
          <Animated.View
            style={[
              styles.backdrop,
              { backgroundColor: colors.foreground, opacity: backdropOpacity },
            ]}
          />
        </Pressable>
        <Animated.View
          style={[
            styles.panel,
            {
              backgroundColor: colors.card,
              paddingTop: insets.top + 16,
              paddingBottom: insets.bottom + 12,
              transform: [{ translateX }],
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={[styles.logo, { backgroundColor: colors.primaryContainer }]}>
                <Text style={[styles.logoText, { color: colors.primaryForeground }]}>R</Text>
              </View>
              <Text style={[styles.wordmark, { color: colors.primaryContainer }]}>Raahi</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              style={styles.iconButton}
              onPress={close}
            >
              <MaterialIcons name="close" size={24} color={colors.foreground} />
            </Pressable>
          </View>

          <View
            style={[
              styles.countryChip,
              { backgroundColor: colors.primaryTint },
            ]}
          >
            <Text style={[styles.countryText, { color: colors.primary }]}>
              {settings?.country ?? 'Choose country'}
            </Text>
          </View>

          {storageError ? (
            <Text style={[styles.error, { color: colors.error }]}>{storageError}</Text>
          ) : null}

          <View style={styles.items}>
            <MenuRow icon="person" label="Profile" colors={colors} onPress={() => navigate('profile')} />
            <MenuRow icon="settings" label="Settings" colors={colors} onPress={() => navigate('settings')} />
            <MenuRow
              icon="menu-book"
              label="Pakistan vs Local rules"
              colors={colors}
              onPress={() => navigate('learn')}
            />
            <MenuRow
              icon="error-outline"
              label="My mistakes"
              count={mistakeCount}
              colors={colors}
              onPress={() => navigate('progress')}
            />
            <MenuRow
              icon="bookmark-border"
              label="Bookmarks"
              count={bookmarkCount}
              colors={colors}
              onPress={() => navigate('progress')}
            />
            <MenuRow
              icon="event"
              label="Test date"
              value={settings?.testDate ? selectedDate.toLocaleDateString() : 'Not set'}
              colors={colors}
              onPress={() => setEditingDate((current) => !current)}
            />
            {editingDate ? (
              <View style={styles.editor}>
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  onChange={(_, date) => {
                    if (date) {
                      void updateSettings({ testDate: date.toISOString() });
                    }
                  }}
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void updateSettings({ testDate: null }).then(() => setEditingDate(false))}
                >
                  <Text style={[styles.link, { color: colors.primary }]}>Clear test date</Text>
                </Pressable>
              </View>
            ) : null}
            <View style={styles.languageRow}>
              <View style={styles.rowLabel}>
                <MaterialIcons name="language" size={22} color={colors.foreground} />
                <Text style={[styles.label, { color: colors.foreground }]}>Language</Text>
              </View>
              <LanguageToggle
                language={settings?.language ?? 'en'}
                onChange={(language: AppLanguage) => void updateSettings({ language })}
              />
            </View>
            <MenuRow
              icon="info-outline"
              label="About"
              colors={colors}
              onPress={() => navigate('about')}
            />
            <MenuRow
              icon="privacy-tip"
              label="Privacy and disclaimer"
              colors={colors}
              onPress={() => navigate('privacy')}
            />
            <MenuRow icon="help-outline" label="Help and support" colors={colors} onPress={() => navigate('help')} />
          </View>

          <Text style={[styles.version, { color: colors.mutedForeground }]}>
            Version 0.4 prototype
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

function MenuRow({
  icon,
  label,
  value,
  count,
  colors,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  value?: string;
  count?: number;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}: ${value}` : label}
      style={styles.menuRow}
      onPress={onPress}
    >
      <MaterialIcons name={icon} size={22} color={colors.foreground} />
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      {value ? <Text style={[styles.value, { color: colors.mutedForeground }]}>{value}</Text> : null}
      {count !== undefined ? (
        <View style={[styles.badge, { backgroundColor: colors.primaryTint }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, flexDirection: 'row' },
  backdropPressable: StyleSheet.absoluteFill,
  backdrop: { flex: 1 },
  panel: {
    width: PANEL_WIDTH,
    height: '100%',
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 20,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  wordmark: { fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 28 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  chipRow: { marginTop: 8, marginBottom: 12 },
  countryChip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  countryText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, marginBottom: 8 },
  items: { gap: 2 },
  menuRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  languageRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20 },
  value: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, marginLeft: 'auto' },
  badge: { minWidth: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  editor: { alignItems: 'flex-start', paddingBottom: 8 },
  link: { fontFamily: 'Inter_600SemiBold', fontSize: 13, lineHeight: 18 },
  version: { marginTop: 'auto', fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
