import { inTransaction, type Database } from './types';

/**
 * One entry per schema version, oldest first. Never edit a released entry:
 * add a new one, so phones on any earlier version reach the same schema.
 */
export const MIGRATIONS: readonly string[] = [
  `
  CREATE TABLE app_meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  ) STRICT;

  CREATE TABLE profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    display_name TEXT CHECK (display_name IS NULL OR length(display_name) BETWEEN 1 AND 30),
    country TEXT CHECK (country IN ('UK', 'ON')),
    test_date TEXT,
    language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur')),
    onboarded INTEGER NOT NULL DEFAULT 0 CHECK (onboarded IN (0, 1))
  ) STRICT;

  CREATE TABLE questions (
    id TEXT PRIMARY KEY NOT NULL,
    country TEXT NOT NULL CHECK (country IN ('UK', 'ON')),
    topic TEXT NOT NULL CHECK (topic <> ''),
    text_en TEXT NOT NULL CHECK (text_en <> ''),
    text_ur TEXT NOT NULL CHECK (text_ur <> ''),
    correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
    explanation_en TEXT NOT NULL CHECK (explanation_en <> ''),
    explanation_ur TEXT NOT NULL CHECK (explanation_ur <> ''),
    source TEXT NOT NULL CHECK (source <> ''),
    source_ref TEXT NOT NULL,
    source_url TEXT,
    verification_status TEXT NOT NULL DEFAULT 'unverified'
      CHECK (verification_status IN ('unverified', 'verified')),
    sort_order INTEGER NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
  ) STRICT;
  CREATE INDEX questions_by_topic ON questions (country, topic);

  CREATE TABLE question_options (
    question_id TEXT NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position BETWEEN 0 AND 3),
    text_en TEXT NOT NULL CHECK (text_en <> ''),
    text_ur TEXT NOT NULL CHECK (text_ur <> ''),
    PRIMARY KEY (question_id, position)
  ) STRICT, WITHOUT ROWID;

  CREATE TABLE attempts (
    id INTEGER PRIMARY KEY,
    country TEXT NOT NULL CHECK (country IN ('UK', 'ON')),
    type TEXT NOT NULL CHECK (type IN ('quiz', 'mock')),
    score INTEGER NOT NULL CHECK (score >= 0),
    total INTEGER NOT NULL CHECK (total > 0),
    finished_at TEXT NOT NULL,
    CHECK (score <= total),
    UNIQUE (country, type, finished_at)
  ) STRICT;
  CREATE INDEX attempts_by_time ON attempts (finished_at);

  CREATE TABLE responses (
    attempt_id INTEGER NOT NULL REFERENCES attempts (id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 0),
    question_id TEXT NOT NULL REFERENCES questions (id) ON DELETE RESTRICT,
    topic TEXT NOT NULL,
    selected_index INTEGER CHECK (selected_index BETWEEN 0 AND 3),
    correct INTEGER NOT NULL CHECK (correct IN (0, 1)),
    PRIMARY KEY (attempt_id, position)
  ) STRICT, WITHOUT ROWID;
  CREATE INDEX responses_by_question ON responses (question_id);

  CREATE TABLE bookmarks (
    id INTEGER PRIMARY KEY,
    question_id TEXT NOT NULL UNIQUE REFERENCES questions (id) ON DELETE RESTRICT
  ) STRICT;

  CREATE TABLE mistakes (
    question_id TEXT PRIMARY KEY NOT NULL REFERENCES questions (id) ON DELETE RESTRICT,
    selected_index INTEGER NOT NULL CHECK (selected_index BETWEEN 0 AND 3),
    correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
    type TEXT NOT NULL CHECK (type IN ('mock', 'practice')),
    finished_at TEXT NOT NULL
  ) STRICT, WITHOUT ROWID;

  -- Topic progress is worked out from responses, so it can never disagree with them.
  -- Only the latest answer to each question counts.
  CREATE VIEW latest_responses AS
    SELECT question_id, correct FROM (
      SELECT r.question_id, r.correct, ROW_NUMBER() OVER (
        PARTITION BY r.question_id ORDER BY a.finished_at DESC, a.id DESC, r.position DESC
      ) AS newest
      FROM responses r JOIN attempts a ON a.id = r.attempt_id
    ) WHERE newest = 1;

  CREATE VIEW topic_progress AS
    SELECT q.country, q.topic,
      COUNT(*) AS question_count,
      COUNT(l.question_id) AS answered,
      COALESCE(SUM(l.correct), 0) AS correct,
      MIN(q.sort_order) AS sort_order
    FROM questions q LEFT JOIN latest_responses l ON l.question_id = q.id
    WHERE q.active = 1
    GROUP BY q.country, q.topic;
  `,
];

/** Brings the database to the newest schema. Each step is applied whole or not at all. */
export async function migrate(db: Database, migrations = MIGRATIONS): Promise<void> {
  const [row] = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  const current = row.user_version;
  if (current > migrations.length) {
    throw new Error(`This database is from a newer version of Raahi (${current}).`);
  }
  for (let version = current; version < migrations.length; version += 1) {
    await inTransaction(db, async () => {
      await db.execAsync(migrations[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
