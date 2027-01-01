import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CountryCode } from '@/src/data/questionRepository';
import { damagedKey } from './jsonList';

const COUNTRY_KEY = 'raahi.country';
const TEST_DATE_KEY = 'raahi.testDate';
const LANGUAGE_KEY = 'raahi.language';
const ONBOARDED_KEY = 'raahi.onboarded';
const DISPLAY_NAME_KEY = 'raahi.displayName';
const SETTINGS_KEYS = [
  'raahi.attempts',
  'raahi.bookmarks',
  'raahi.mistakes',
  damagedKey('raahi.attempts'),
  damagedKey('raahi.bookmarks'),
  damagedKey('raahi.mistakes'),
  COUNTRY_KEY,
  TEST_DATE_KEY,
  LANGUAGE_KEY,
  ONBOARDED_KEY,
  DISPLAY_NAME_KEY,
  // Written by earlier versions and never read.
  'raahi:last-result',
] as const;

export type AppLanguage = 'en' | 'ur';

export interface AppSettings {
  country: CountryCode | null;
  testDate: string | null;
  language: AppLanguage;
  onboarded: boolean;
  displayName?: string;
}

function parseCountry(value: string | null): CountryCode | null {
  return value === 'UK' || value === 'ON' ? value : null;
}

function parseLanguage(value: string | null): AppLanguage {
  if (value === 'en' || value === 'ur') return value;
  return 'en';
}

export async function loadSettings(): Promise<AppSettings> {
  const [country, testDate, language, onboarded, displayName] = await AsyncStorage.multiGet([
    COUNTRY_KEY,
    TEST_DATE_KEY,
    LANGUAGE_KEY,
    ONBOARDED_KEY,
    DISPLAY_NAME_KEY,
  ]);

  return {
    country: parseCountry(country[1]),
    testDate: testDate[1] && !Number.isNaN(Date.parse(testDate[1])) ? testDate[1] : null,
    language: parseLanguage(language[1]),
    onboarded: onboarded[1] === 'true',
    displayName: displayName[1]?.trim().slice(0, 30) || undefined,
  };
}

const listeners = new Set<() => void>();

/** Calls the listener after any saved setting changes. Returns an unsubscribe function. */
export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Makes every screen read the saved settings again. */
export function notifySettingsChanged() {
  listeners.forEach((listener) => listener());
}

/** Writes only the given settings, so two screens saving at once cannot undo each other. */
export async function updateSettings(changes: Partial<AppSettings>): Promise<void> {
  const entries: [string, string][] = [];
  if ('country' in changes) entries.push([COUNTRY_KEY, changes.country ?? '']);
  if ('testDate' in changes) entries.push([TEST_DATE_KEY, changes.testDate ?? '']);
  if (changes.language) entries.push([LANGUAGE_KEY, changes.language]);
  if (changes.onboarded !== undefined) entries.push([ONBOARDED_KEY, String(changes.onboarded)]);
  if ('displayName' in changes) {
    entries.push([DISPLAY_NAME_KEY, changes.displayName?.trim().slice(0, 30) ?? '']);
  }
  await AsyncStorage.multiSet(entries);
  notifySettingsChanged();
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([...SETTINGS_KEYS]);
  notifySettingsChanged();
}
