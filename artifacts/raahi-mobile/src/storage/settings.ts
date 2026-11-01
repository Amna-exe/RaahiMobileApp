import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CountryCode } from '@/src/data/questionRepository';

const COUNTRY_KEY = 'raahi.country';
const TEST_DATE_KEY = 'raahi.testDate';
const LANGUAGE_KEY = 'raahi.language';
const ONBOARDED_KEY = 'raahi.onboarded';
const SETTINGS_KEYS = [
  'raahi.attempts',
  'raahi.bookmarks',
  'raahi.mistakes',
  COUNTRY_KEY,
  TEST_DATE_KEY,
  LANGUAGE_KEY,
  ONBOARDED_KEY,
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
    'raahi.displayName',
  ]);

  return {
    country: parseCountry(country[1]),
    testDate: testDate[1] && !Number.isNaN(Date.parse(testDate[1])) ? testDate[1] : null,
    language: parseLanguage(language[1]),
    onboarded: onboarded[1] === 'true',
    displayName: displayName[1]?.trim().slice(0, 30) || undefined,
  };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const displayName = settings.displayName?.trim().slice(0, 30) ?? '';
  await AsyncStorage.multiSet([
    [COUNTRY_KEY, settings.country ?? ''],
    [TEST_DATE_KEY, settings.testDate ?? ''],
    [LANGUAGE_KEY, settings.language],
    [ONBOARDED_KEY, String(settings.onboarded)],
    ['raahi.displayName', displayName],
  ]);
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([...SETTINGS_KEYS, 'raahi.displayName']);
}
