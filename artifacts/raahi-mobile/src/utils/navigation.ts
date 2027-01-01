import { router } from 'expo-router';

/** Goes back, or Home when the screen was opened directly from a link. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
