import { useEffect } from 'react';
import { BackHandler } from 'react-native';
import { confirm } from '@/src/utils/confirm';
import { goBack } from '@/src/utils/navigation';

interface ExitGuard {
  /** True while leaving would lose progress. */
  active: boolean;
  title: string;
  message: string;
  actionLabel: string;
}

/** Confirms before leaving, for both the on-screen button and Android back. */
export function useExitGuard({ active, title, message, actionLabel }: ExitGuard) {
  async function leave() {
    if (!active || (await confirm(title, message, actionLabel))) goBack();
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!active) return false;
      void leave();
      return true;
    });
    return () => subscription.remove();
  });

  return leave;
}
