import { DatabaseSync } from 'node:sqlite';
import type { Database } from '../src/storage/database/types';

let failure: RegExp | null = null;

/** Makes the next matching statement fail, like a full disk. */
export function failNext(statement: RegExp) {
  failure = statement;
}

/** Gives Node's built-in SQLite the same methods as expo-sqlite. */
export function wrap(sqlite: DatabaseSync, close = () => sqlite.close()): Database {
  return {
    execAsync: async (sql) => sqlite.exec(sql),
    runAsync: async (sql, params) => {
      if (failure?.test(sql)) {
        failure = null;
        throw new Error('disk full');
      }
      return sqlite.prepare(sql).run(...params);
    },
    getAllAsync: async <T,>(sql: string, params: (string | number | null)[]) =>
      sqlite.prepare(sql).all(...params).map((row) => ({ ...row })) as T[],
    closeAsync: async () => close(),
  };
}

/** Database files for tests. They stay when a connection closes, as on a phone. */
export const files = new Map<string, DatabaseSync>();

export async function openDatabaseAsync(name: string): Promise<Database> {
  const sqlite = files.get(name) ?? new DatabaseSync(':memory:');
  files.set(name, sqlite);
  return wrap(sqlite, () => undefined);
}

export async function deleteDatabaseAsync(name: string): Promise<void> {
  files.delete(name);
}
