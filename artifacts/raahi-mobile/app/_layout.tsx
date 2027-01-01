import React, { useEffect, useState } from 'react';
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
import { NotoNastaliqUrdu_400Regular } from '@expo-google-fonts/noto-nastaliq-urdu';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { loadSettings } from '@/src/storage/settings';
import * as SplashScreen from 'expo-splash-screen';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// Going back from a screen opened by a link leads to Home.
export const unstable_settings = { anchor: '(tabs)' };

function RootLayoutNav({ needsOnboarding }: { needsOnboarding: boolean }) {
  useEffect(() => {
    if (needsOnboarding) router.replace('/onboarding');
  }, [needsOnboarding]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    NotoNastaliqUrdu_400Regular,
  });
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [settingsError, setSettingsError] = useState<Error | null>(null);

  useEffect(() => {
    loadSettings()
      .then((settings) => {
        // Keep the opened route, so links and restored screens still work.
        setNeedsOnboarding(!settings.onboarded || !settings.country);
        setSettingsLoaded(true);
      })
      .catch(() => {
        setSettingsError(new Error('Could not load saved settings from this device.'));
        setSettingsLoaded(true);
      });
  }, []);

  useEffect(() => {
    if ((fontsLoaded || fontError) && settingsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, settingsLoaded]);

  if ((!fontsLoaded && !fontError) || !settingsLoaded) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView>
            <KeyboardProvider>
              {settingsError ? (
                <ErrorFallback error={settingsError} resetError={() => setSettingsError(null)} />
              ) : (
                <RootLayoutNav needsOnboarding={needsOnboarding} />
              )}
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
