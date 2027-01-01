import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteDatabaseAsync, openDatabaseAsync } from 'expo-sqlite';
import questionData from '../../../data/questions.json';
import { importLegacyData, LEGACY_KEYS } from './legacyImport';
import { migrate } from './migrations';
import { syncQuestions } from './questionSync';
import { inTransaction, type Database } from './types';

const DEFAULT_FILE = 'raahi.db';
/** Set only after a damaged file was replaced: the file in use, then the damaged ones. */
const FILES_KEY = 'raahi.databaseFiles';

let connection: Database | null = null;
// Everything runs one after another on the single connection, so a read never
// sees half of a write and two quick taps cannot overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task);
  queue = next.catch(() => undefined);
  return next;
}

async function databaseFiles(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(FILES_KEY);
  return stored ? stored.split(',') : [DEFAULT_FILE];
}

function isDamaged(error: unknown): boolean {
  return /malformed|not a database|integrity/i.test(error instanceof Error ? error.message : String(error));
}

async function prepare(file: string): Promise<Database> {
  const db = (await openDatabaseAsync(file, { useNewConnection: true })) as Database;
  try {
    const [check] = await db.getAllAsync<{ quick_check: string }>('PRAGMA quick_check(1)', []);
    if (check.quick_check !== 'ok') throw new Error(`Database integrity check failed: ${check.quick_check}`);
    await db.execAsync('PRAGMA foreign_keys = ON');
    await migrate(db);
    await syncQuestions(db, questionData);
    await importLegacyData(db);
    return db;
  } catch (error) {
    await db.closeAsync().catch(() => undefined);
    throw error;
  }
}

async function open(): Promise<Database> {
  const files = await databaseFiles();
  try {
    return await prepare(files[0]);
  } catch (error) {
    if (!isDamaged(error)) throw error;
    // Start again in a new file. The damaged one is kept until the learner deletes their data.
    const replacement = `raahi-${Date.now()}.db`;
    const db = await prepare(replacement);
    await AsyncStorage.setItem(FILES_KEY, [replacement, ...files].join(','));
    return db;
  }
}

/** Runs work on the database, opening it first if needed. Use `write` to change data. */
export function read<T>(work: (db: Database) => Promise<T>): Promise<T> {
  return enqueue(async () => {
    connection ??= await open();
    return work(connection);
  });
}

/** Changes data completely or not at all. */
export function write<T>(work: (db: Database) => Promise<T>): Promise<T> {
  return read((db) => inTransaction(db, () => work(db)));
}

export function closeDatabase(): Promise<void> {
  return enqueue(async () => {
    await connection?.closeAsync();
    connection = null;
  });
}

/** Deletes the database files and everything earlier versions stored. */
export function deleteAllStoredData(): Promise<void> {
  return enqueue(async () => {
    // First, so that a failure below cannot bring old data back through the import.
    await AsyncStorage.multiRemove([...LEGACY_KEYS]);
    connection ??= await open();
    const files = await databaseFiles();
    await connection.closeAsync();
    connection = null;
    for (const file of files) await deleteDatabaseAsync(file);
    await AsyncStorage.removeItem(FILES_KEY);
  });
}
