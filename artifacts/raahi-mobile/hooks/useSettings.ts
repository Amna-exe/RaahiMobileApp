import { useEffect, useState } from 'react';
import { loadSettings, subscribeSettings, type AppSettings } from '@/src/storage/settings';

/** Saved settings, kept in step with changes made on any other screen. */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const load = () => {
      loadSettings()
        .then((loaded) => {
          if (!active) return;
          setSettings(loaded);
          setFailed(false);
        })
        .catch(() => {
          if (active) setFailed(true);
        });
    };
    load();
    const unsubscribe = subscribeSettings(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { settings, failed };
}
