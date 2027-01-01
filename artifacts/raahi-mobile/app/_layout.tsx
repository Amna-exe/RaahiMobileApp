import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorFallback } from '@/components/ErrorFallback';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { NotoNastaliqUrdu_400Regular, NotoNastaliqUrdu_700Bold } from '@expo-google-fonts/noto-nastaliq-urdu';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { SettingsProvider, useSettings } from '@/hooks/useSettings';
import { useColors } from '@/hooks/useColors';
import { useTranslation } from '@/hooks/useTranslation';
import { notifySettingsChanged } from '@/src/storage/settings';
import { directionProps, directionStyle } from '@/src/utils/direction';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import * as SplashScreen from 'expo-splash-screen';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// Going back from a screen opened by a link leads to Home.
export const unstable_settings = { anchor: '(tabs)' };

function RootLayoutNav({ needsOnboarding }: { needsOnboarding: boolean }) {
  const colors = useColors();

  useEffect(() => {
    if (needsOnboarding) router.replace('/onboarding');
  }, [needsOnboarding]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    NotoNastaliqUrdu_400Regular,
    NotoNastaliqUrdu_700Bold,
  });
  const colors = useColors();
  const { rtl } = useTranslation();
  const { settings, failed } = useSettings();
  const ready = (fontsLoaded || fontError) && (settings || failed);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Android shows this colour behind screens while they change.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background]);

  if (!ready) return null;

  return (
    <View {...directionProps(rtl)} style={[styles.root, directionStyle(rtl), { backgroundColor: colors.background }]}>
      <StatusBar style="auto" />
      {settings ? (
        // Keep the opened route, so links and restored screens still work.
        <RootLayoutNav needsOnboarding={!settings.onboarded || !settings.country} />
      ) : (
        <ErrorFallback error={new Error('Could not load saved settings from this device.')} resetError={notifySettingsChanged} />
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <ErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <GestureHandlerRootView>
              <KeyboardProvider>
                <App />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </QueryClientProvider>
        </ErrorBoundary>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
