import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageToggle } from '@/components/LanguageToggle';
import { useColors } from '@/hooks/useColors';
import { useSettings } from '@/hooks/useSettings';
import { TestDateField } from '@/src/components/ui/TestDateField';
import { COUNTRY_LABELS, questionRepository } from '@/src/data/questionRepository';
import { tutorUrl } from '@/src/tutor/client';
import { loadBookmarks } from '@/src/storage/bookmarks';
import { loadMistakes } from '@/src/storage/mistakes';
import {
  updateSettings,
  type AppLanguage,
  type AppSettings,
} from '@/src/storage/settings';
import { Text } from '@/src/components/ui/Text';
import { useTranslation } from '@/hooks/useTranslation';
import { formatDate } from '@/src/utils/formatDate';
import { directionProps, directionStyle } from '@/src/utils/direction';

const PANEL_WIDTH = Math.min(Dimensions.get('window').width * 0.8, 320);

interface SidePanelProps {
  visible: boolean;
  onClose: () => void;
}

export function SidePanel({ visible, onClose }: SidePanelProps) {
  const colors = useColors();
  const { t, rtl } = useTranslation();
  const insets = useSafeAreaInsets();
  const hidden = useRef(new Animated.Value(1)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const { settings, failed } = useSettings();
  const country = settings?.country ?? null;
  const [mistakeCount, setMistakeCount] = useState(0);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [editingDate, setEditingDate] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.timing(hidden, {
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

  }, [backdropOpacity, hidden, visible]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    Promise.all([loadMistakes(country), loadBookmarks()])
      .then(([mistakes, bookmarks]) => {
        if (!active) return;
        setMistakeCount(mistakes.length);
        setBookmarkCount(
          questionRepository
            .getQuestionsByIds(bookmarks)
            .filter((question) => !country || question.country === country).length,
        );
        setStorageError(null);
      })
      .catch(() => {
        if (active) setStorageError('Could not load saved menu settings.');
      });
    return () => {
      active = false;
    };
  }, [country, visible]);

  function close() {
    Animated.parallel([
      Animated.timing(hidden, {
        toValue: 1,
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

  function navigate(href: Href) {
    close();
    router.push(href);
  }

  function save(changes: Partial<AppSettings>) {
    updateSettings(changes)
      .then(() => setStorageError(null))
      .catch(() => setStorageError('Could not save this change on your device.'));
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View {...directionProps(rtl)} style={[styles.modal, directionStyle(rtl)]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Close menu')}
          style={styles.backdropPressable}
          onPress={close}
        >
          <Animated.View
            style={[
              styles.backdrop,
              { backgroundColor: colors.scrim, opacity: backdropOpacity },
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
              transform: [
                {
                  // The panel sits on the side where reading starts.
                  translateX: hidden.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, rtl ? PANEL_WIDTH : -PANEL_WIDTH],
                  }),
                },
              ],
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
              accessibilityLabel={t('Close menu')}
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
              {country ? COUNTRY_LABELS[country] : 'Choose country'}
            </Text>
          </View>

          {storageError || failed ? (
            <Text style={[styles.error, { color: colors.error }]}>
              {storageError ?? 'Could not load saved menu settings.'}
            </Text>
          ) : null}

          <ScrollView style={styles.scroll} contentContainerStyle={styles.items}>
            <MenuRow icon="person" label="Profile" colors={colors} onPress={() => navigate('/profile')} />
            <MenuRow icon="settings" label="Settings" colors={colors} onPress={() => navigate('/settings')} />
            <MenuRow
              icon="menu-book"
              label="Pakistan vs Local rules"
              colors={colors}
              onPress={() => navigate({ pathname: '/learn', params: { view: 'rules' } })}
            />
            {tutorUrl() ? (
              <MenuRow
                icon="chat-bubble-outline"
                label="Ask the tutor"
                value={t('Needs internet')}
                colors={colors}
                onPress={() => navigate('/tutor')}
              />
            ) : null}
            <MenuRow
              icon="error-outline"
              label="My mistakes"
              count={mistakeCount}
              colors={colors}
              onPress={() => navigate({ pathname: '/progress', params: { view: 'saved' } })}
            />
            <MenuRow
              icon="bookmark-border"
              label="Bookmarks"
              count={bookmarkCount}
              colors={colors}
              onPress={() => navigate({ pathname: '/progress', params: { view: 'saved' } })}
            />
            <MenuRow
              icon="event"
              label="Test date"
              value={settings?.testDate ? formatDate(settings.testDate, settings.language) : t('Not set')}
              colors={colors}
              onPress={() => setEditingDate((current) => !current)}
            />
            {editingDate ? (
              <View style={styles.editor}>
                <TestDateField value={settings?.testDate ?? null} onChange={(testDate) => save({ testDate })} />
              </View>
            ) : null}
            <View style={styles.languageRow}>
              <View style={styles.rowLabel}>
                <MaterialIcons name="language" size={22} color={colors.foreground} />
                <Text style={[styles.label, { color: colors.foreground }]}>Language</Text>
              </View>
              <LanguageToggle
                language={settings?.language ?? 'en'}
                onChange={(language: AppLanguage) => save({ language })}
              />
            </View>
            <MenuRow icon="workspace-premium" label="Plans" colors={colors} onPress={() => navigate('/plans')} />
            <MenuRow
              icon="info-outline"
              label="About"
              colors={colors}
              onPress={() => navigate('/about')}
            />
            <MenuRow
              icon="privacy-tip"
              label="Privacy and disclaimer"
              colors={colors}
              onPress={() => navigate('/privacy')}
            />
            <MenuRow icon="help-outline" label="Help and support" colors={colors} onPress={() => navigate('/help')} />
          </ScrollView>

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
  const { t } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${t(label)}: ${value}` : t(label)}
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
    borderTopEndRadius: 16,
    borderBottomEndRadius: 16,
    paddingHorizontal: 20,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  wordmark: { fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 28 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  countryChip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  countryText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 },
  error: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, marginBottom: 8 },
  scroll: { flex: 1 },
  items: { gap: 2 },
  menuRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  languageRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20 },
  value: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, marginStart: 'auto' },
  badge: { minWidth: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  editor: { paddingBottom: 8 },
  version: { marginTop: 'auto', fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
