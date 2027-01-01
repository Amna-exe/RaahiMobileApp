import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadSettings, subscribeSettings, type AppSettings } from '@/src/storage/settings';

interface SettingsState {
  /** Null until the first load finishes. */
  settings: AppSettings | null;
  failed: boolean;
}

const SettingsContext = createContext<SettingsState>({ settings: null, failed: false });

/** Loads saved settings once for the whole app and follows later changes. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SettingsState>({ settings: null, failed: false });

  useEffect(() => {
    let active = true;
    const load = () => {
      loadSettings()
        .then((settings) => {
          if (active) setState({ settings, failed: false });
        })
        .catch(() => {
          if (active) setState((current) => ({ ...current, failed: true }));
        });
    };
    load();
    const unsubscribe = subscribeSettings(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return <SettingsContext.Provider value={state}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
