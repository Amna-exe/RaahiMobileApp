import AsyncStorage from '@react-native-async-storage/async-storage';
import { inTransaction, type Database, type SqlValue } from './types';

// Versions before the database kept everything under these AsyncStorage keys.
const LISTS = { attempts: 'raahi.attempts', bookmarks: 'raahi.bookmarks', mistakes: 'raahi.mistakes' };
const SETTINGS = ['raahi.country', 'raahi.testDate', 'raahi.language', 'raahi.onboarded', 'raahi.displayName'];

/** Every key an earlier version may have left behind. */
export const LEGACY_KEYS: readonly string[] = [
  ...Object.values(LISTS),
  ...Object.values(LISTS).map((key) => `${key}.damaged`),
  ...SETTINGS,
  'raahi:last-result',
];

type Row = Record<string, unknown>;

function parseList(stored: string | null | undefined): unknown[] {
  if (!stored) return [];
  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const isRow = (value: unknown): value is Row => typeof value === 'object' && value !== null;
const isCountry = (value: unknown): value is string => value === 'UK' || value === 'ON';
const isIndex = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 3;

function isoDate(value: unknown): string | null {
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

/**
 * Copies data from earlier versions into the database, once. Damaged records
 * are skipped. The old data is left where it is, so nothing is lost if a
 * record could not be read.
 */
export async function importLegacyData(db: Database): Promise<void> {
  const [done] = await db.getAllAsync("SELECT 1 FROM app_meta WHERE key = 'legacy_import'", []);
  if (done) return;

  const stored = new Map(await AsyncStorage.multiGet([...Object.values(LISTS), ...SETTINGS]));
  const known = new Map(
    (await db.getAllAsync<{ id: string; country: string }>('SELECT id, country FROM questions', [])).map(
      ({ id, country }) => [id, country],
    ),
  );
  const counts = { attempts: 0, bookmarks: 0, mistakes: 0, skipped: 0 };
  const insert = (sql: string, params: SqlValue[]) => db.runAsync(sql, params);

  await inTransaction(db, async () => {
    // Attempts were stored newest first. Oldest first keeps ids in time order.
    for (const item of parseList(stored.get(LISTS.attempts)).reverse()) {
      const row = isRow(item) ? item : {};
      const type = row.type ?? 'quiz';
      // Early versions stored the time as savedAt.
      const finishedAt = isoDate(row.finishedAt ?? row.savedAt);
      const { country, score, total } = row;
      if (
        !isCountry(country) || (type !== 'quiz' && type !== 'mock') || !finishedAt ||
        !Number.isInteger(score) || !Number.isInteger(total) ||
        (score as number) < 0 || (total as number) <= 0 || (score as number) > (total as number)
      ) {
        counts.skipped += 1;
        continue;
      }
      const key = [country, type, finishedAt];
      const [existing] = await db.getAllAsync(
        'SELECT 1 FROM attempts WHERE country = ? AND type = ? AND finished_at = ?', key,
      );
      if (existing) continue;
      await insert('INSERT INTO attempts (country, type, finished_at, score, total) VALUES (?, ?, ?, ?, ?)', [
        ...key, score as number, total as number,
      ]);
      const [{ id }] = await db.getAllAsync<{ id: number }>('SELECT last_insert_rowid() AS id', []);
      counts.attempts += 1;

      const answers = Array.isArray(row.answers) ? row.answers : [];
      for (const [position, answer] of answers.entries()) {
        if (
          isRow(answer) && typeof answer.questionId === 'string' && known.has(answer.questionId) &&
          typeof answer.topic === 'string' && typeof answer.correct === 'boolean'
        ) {
          await insert(
            'INSERT INTO responses (attempt_id, position, question_id, topic, correct) VALUES (?, ?, ?, ?, ?)',
            [id, position, answer.questionId, answer.topic, Number(answer.correct)],
          );
        } else counts.skipped += 1;
      }
    }

    for (const item of parseList(stored.get(LISTS.bookmarks))) {
      if (typeof item === 'string' && known.has(item)) {
        await insert('INSERT INTO bookmarks (question_id) VALUES (?) ON CONFLICT DO NOTHING', [item]);
        counts.bookmarks += 1;
      } else counts.skipped += 1;
    }

    for (const item of parseList(stored.get(LISTS.mistakes))) {
      const row = isRow(item) ? item : {};
      const finishedAt = isoDate(row.finishedAt);
      if (
        typeof row.questionId === 'string' && isCountry(row.country) && known.get(row.questionId) === row.country &&
        isIndex(row.selectedIndex) && isIndex(row.correctIndex) && finishedAt &&
        (row.type === 'mock' || row.type === 'practice')
      ) {
        await insert(
          `INSERT INTO mistakes (question_id, selected_index, correct_index, type, finished_at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (question_id) DO UPDATE SET selected_index = excluded.selected_index,
             correct_index = excluded.correct_index, type = excluded.type, finished_at = excluded.finished_at
           WHERE excluded.finished_at > mistakes.finished_at`,
          [row.questionId, row.selectedIndex, row.correctIndex, row.type, finishedAt],
        );
        counts.mistakes += 1;
      } else counts.skipped += 1;
    }

    const country = stored.get('raahi.country');
    await insert(
      'INSERT INTO profile (id, display_name, country, test_date, language, onboarded) VALUES (1, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
      [
        stored.get('raahi.displayName')?.trim().slice(0, 30) || null,
        isCountry(country) ? country : null,
        isoDate(stored.get('raahi.testDate')),
        stored.get('raahi.language') === 'ur' ? 'ur' : 'en',
        Number(stored.get('raahi.onboarded') === 'true'),
      ],
    );
    await insert("INSERT INTO app_meta (key, value) VALUES ('legacy_import', ?)", [JSON.stringify(counts)]);
  });
}
