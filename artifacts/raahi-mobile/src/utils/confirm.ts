import { Alert, Platform } from 'react-native';

/** Asks before a destructive step. Resolves false if the person backs out. */
export function confirm(title: string, message: string, actionLabel: string, cancelLabel: string): Promise<boolean> {
  // React Native's Alert does nothing in the browser preview.
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
        { text: actionLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
