import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatabaseSync } from 'node:sqlite';
import questionData from '@/data/questions.json';
import { loadAttempts, saveAttempt } from '@/src/storage/attempts';
import { loadBookmarks, setBookmark } from '@/src/storage/bookmarks';
import { closeDatabase, read } from '@/src/storage/database';
import { MIGRATIONS, migrate } from '@/src/storage/database/migrations';
import { syncQuestions, type BundledQuestion } from '@/src/storage/database/questionSync';
import { loadMistakes } from '@/src/storage/mistakes';
import { loadSettings, updateSettings } from '@/src/storage/settings';
import { files, wrap } from '@/test-support/nodeSqlite';
import { resetStorage } from '@/test-support/resetStorage';

const bank = questionData as BundledQuestion[];
const day = (n: number) => `2027-01-0${n}T10:00:00.000Z`;
const count = async (table: string) =>
  (await read((db) => db.getAllAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`, [])))[0].n;

beforeEach(resetStorage);

describe('migrations', () => {
  const version = async (db: ReturnType<typeof wrap>) =>
    (await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []))[0].user_version;

  it('can run again without changing anything', async () => {
    const db = wrap(new DatabaseSync(':memory:'));
    await migrate(db);
    await migrate(db);
    expect(await version(db)).toBe(MIGRATIONS.length);
  });

  it('keeps saved data when a later version is added', async () => {
    const db = wrap(new DatabaseSync(':memory:'));
    await migrate(db);
    await db.runAsync("INSERT INTO profile (id, display_name) VALUES (1, 'Sana')", []);
    await migrate(db, [...MIGRATIONS, 'ALTER TABLE profile ADD COLUMN extra TEXT']);
    expect(await db.getAllAsync('SELECT display_name, extra FROM profile', [])).toEqual([{ display_name: 'Sana', extra: null }]);
  });

  it('undoes a step that fails half way', async () => {
    const db = wrap(new DatabaseSync(':memory:'));
    await migrate(db);
    await expect(migrate(db, [...MIGRATIONS, 'CREATE TABLE half (id INTEGER); SELECT * FROM missing'])).rejects.toThrow(/missing/);
    expect(await version(db)).toBe(MIGRATIONS.length);
    expect(await db.getAllAsync("SELECT 1 FROM sqlite_master WHERE name = 'half'", [])).toEqual([]);
  });

  it('does not touch a database from a newer app', async () => {
    const db = wrap(new DatabaseSync(':memory:'));
    await db.execAsync('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toThrow(/newer version/);
    expect(await version(db)).toBe(99);
  });
});

describe('question bank copy', () => {
  it('holds every shipped question with four options and its real verification status', async () => {
    expect(await count('questions')).toBe(bank.length);
    expect(await count('question_options')).toBe(bank.length * 4);
    expect(await count("questions WHERE verification_status = 'verified'")).toBe(
      bank.filter((question) => question.review_status === 'verified').length,
    );
  });

  it('updates changed questions, and switches off removed ones without losing bookmarks', async () => {
    await setBookmark(bank[1].id, true);
    await read((db) => syncQuestions(db, [{ ...bank[0], text_en: 'Changed?' }]));
    const rows = await read((db) =>
      db.getAllAsync('SELECT text_en, active FROM questions WHERE id IN (?, ?) ORDER BY active DESC', [bank[0].id, bank[1].id]),
    );
    expect(rows).toEqual([{ text_en: 'Changed?', active: 1 }, { text_en: bank[1].text_en, active: 0 }]);
    expect(await loadBookmarks()).toEqual([bank[1].id]);
  });
});

describe('data from earlier versions', () => {
  const attempt = { country: 'UK', score: 1, total: 2, finishedAt: day(2), type: 'mock' };
  const mistake = { country: 'UK', questionId: 'UK-001', selectedIndex: 2, correctIndex: 0, finishedAt: day(1), type: 'practice' };
  const store = (values: Record<string, unknown>) =>
    AsyncStorage.multiSet(
      Object.entries(values).map(([key, value]) => [`raahi.${key}`, typeof value === 'string' ? value : JSON.stringify(value)]),
    );

  it('moves everything across', async () => {
    await store({
      country: 'ON', language: 'ur', onboarded: 'true', displayName: 'Sana', testDate: day(9),
      attempts: [{ ...attempt, answers: [{ questionId: 'UK-001', topic: 'Road rules', correct: true }] }, { country: 'ON', score: 3, total: 5, savedAt: day(1) }],
      bookmarks: ['UK-002', 'UK-001'],
      mistakes: [mistake],
    });
    expect(await loadSettings()).toEqual({ country: 'ON', language: 'ur', onboarded: true, displayName: 'Sana', testDate: day(9) });
    expect(await loadAttempts()).toEqual([attempt, { country: 'ON', score: 3, total: 5, finishedAt: day(1), type: 'quiz' }]);
    expect(await count('responses')).toBe(1);
    expect(await loadBookmarks()).toEqual(['UK-002', 'UK-001']);
    expect(await loadMistakes()).toEqual([mistake]);
  });

  it('runs once, so restarts never duplicate data or undo later changes', async () => {
    await store({ attempts: [attempt, attempt], bookmarks: ['UK-001', 'UK-001'], mistakes: [mistake, { ...mistake, finishedAt: day(3), selectedIndex: 3 }], displayName: 'Old' });
    expect(await loadAttempts()).toHaveLength(1);
    await updateSettings({ displayName: 'New' });
    await setBookmark('UK-001', false);
    await closeDatabase();
    expect(await loadAttempts()).toHaveLength(1);
    expect(await loadMistakes()).toEqual([expect.objectContaining({ selectedIndex: 3 })]);
    expect(await loadBookmarks()).toEqual([]);
    expect((await loadSettings()).displayName).toBe('New');
  });

  it('skips damaged records, counts them and leaves the originals alone', async () => {
    const attempts = JSON.stringify([attempt, null, { ...attempt, score: 9 }, { ...attempt, country: 'FR' }, { ...attempt, finishedAt: 'soon' }]);
    await store({ attempts, bookmarks: ['UK-001', 4, 'gone'], mistakes: '{not json', country: 'FR', testDate: 'soon', language: 'xx' });
    expect(await loadAttempts()).toHaveLength(1);
    expect(await loadBookmarks()).toEqual(['UK-001']);
    expect(await loadMistakes()).toEqual([]);
    expect(await loadSettings()).toMatchObject({ country: null, testDate: null, language: 'en' });
    expect(await AsyncStorage.getItem('raahi.attempts')).toBe(attempts);
    const [{ value }] = await read((db) => db.getAllAsync<{ value: string }>("SELECT value FROM app_meta WHERE key = 'legacy_import'", []));
    expect(JSON.parse(value)).toMatchObject({ attempts: 1, bookmarks: 1, skipped: 6 });
  });

  it('tries again when the old data could not be read', async () => {
    await store({ bookmarks: ['UK-001'] });
    jest.mocked(AsyncStorage.multiGet).mockRejectedValueOnce(new Error('busy'));
    await expect(loadBookmarks()).rejects.toThrow('busy');
    expect(await loadBookmarks()).toEqual(['UK-001']);
  });
});

describe('a damaged database file', () => {
  it('is kept aside while a new one starts, and stays replaced after a restart', async () => {
    const damaged = new DatabaseSync(':memory:');
    jest.spyOn(damaged, 'prepare').mockImplementation(() => {
      throw new Error('database disk image is malformed');
    });
    files.set('raahi.db', damaged);
    await saveAttempt({ country: 'UK', score: 1, total: 1, finishedAt: day(1), type: 'quiz' });
    expect(files.get('raahi.db')).toBe(damaged);
    await closeDatabase();
    expect(await loadAttempts()).toHaveLength(1);
    expect(files.size).toBe(2);
  });

  it('is not assumed for other failures', async () => {
    const busy = new DatabaseSync(':memory:');
    jest.spyOn(busy, 'prepare').mockImplementationOnce(() => {
      throw new Error('database is locked');
    });
    files.set('raahi.db', busy);
    await expect(loadAttempts()).rejects.toThrow('locked');
    expect(await loadAttempts()).toEqual([]);
    expect(files.size).toBe(1);
  });
});
