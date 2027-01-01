import type { CountryCode } from '@/src/data/questionRepository';
import { deleteAllStoredData, read, write } from './database';
import type { SqlValue } from './database/types';

export type AppLanguage = 'en' | 'ur';

export interface AppSettings {
  country: CountryCode | null;
  testDate: string | null;
  language: AppLanguage;
  onboarded: boolean;
  displayName?: string;
}

interface ProfileRow {
  country: CountryCode | null;
  test_date: string | null;
  language: AppLanguage;
  onboarded: number;
  display_name: string | null;
}

export async function loadSettings(): Promise<AppSettings> {
  const [row] = await read((db) => db.getAllAsync<ProfileRow>('SELECT * FROM profile WHERE id = 1', []));
  return {
    country: row?.country ?? null,
    testDate: row?.test_date ?? null,
    language: row?.language ?? 'en',
    onboarded: row?.onboarded === 1,
    displayName: row?.display_name ?? undefined,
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
  const columns: [string, SqlValue][] = [];
  if ('country' in changes) columns.push(['country', changes.country ?? null]);
  if ('testDate' in changes) columns.push(['test_date', changes.testDate ?? null]);
  if (changes.language) columns.push(['language', changes.language]);
  if (changes.onboarded !== undefined) columns.push(['onboarded', Number(changes.onboarded)]);
  if ('displayName' in changes) {
    columns.push(['display_name', changes.displayName?.trim().slice(0, 30) || null]);
  }
  if (columns.length === 0) return;
  await write(async (db) => {
    await db.runAsync('INSERT INTO profile (id) VALUES (1) ON CONFLICT (id) DO NOTHING', []);
    // Column names come from the list above, never from user input.
    await db.runAsync(
      `UPDATE profile SET ${columns.map(([name]) => `${name} = ?`).join(', ')} WHERE id = 1`,
      columns.map(([, value]) => value),
    );
  });
  notifySettingsChanged();
}

export async function clearAllData(): Promise<void> {
  await deleteAllStoredData();
  notifySettingsChanged();
}
