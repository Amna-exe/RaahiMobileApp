import type { CountryCode } from '@/src/data/questionRepository';
import { read, write } from './database';

export type AttemptType = 'quiz' | 'mock';

export interface AttemptAnswer {
  questionId: string;
  topic: string;
  correct: boolean;
  /** Missing on blank mock answers and on answers saved before choices were kept. */
  selectedIndex?: number;
}

export interface ExamAttempt {
  country: CountryCode;
  score: number;
  total: number;
  finishedAt: string;
  type: AttemptType;
  /** Saved with a new attempt. Lists of attempts leave it out. */
  answers?: AttemptAnswer[];
}

/** Every attempt, newest first. */
export function loadAttempts(): Promise<ExamAttempt[]> {
  return read((db) =>
    db.getAllAsync<ExamAttempt>(
      `SELECT country, score, total, finished_at AS finishedAt, type
       FROM attempts ORDER BY finished_at DESC, id DESC`,
      [],
    ),
  );
}

/** Saves an attempt with its answers. Saving the same attempt again changes nothing. */
export function saveAttempt(attempt: ExamAttempt): Promise<void> {
  const { country, type, finishedAt, score, total, answers = [] } = attempt;
  return write(async (db) => {
    const key = [country, type, finishedAt];
    const [existing] = await db.getAllAsync(
      'SELECT 1 FROM attempts WHERE country = ? AND type = ? AND finished_at = ?',
      key,
    );
    if (existing) return;
    await db.runAsync(
      'INSERT INTO attempts (country, type, finished_at, score, total) VALUES (?, ?, ?, ?, ?)',
      [...key, score, total],
    );
    const [{ id }] = await db.getAllAsync<{ id: number }>('SELECT last_insert_rowid() AS id', []);
    for (const [position, answer] of answers.entries()) {
      await db.runAsync(
        `INSERT INTO responses (attempt_id, position, question_id, topic, selected_index, correct)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, position, answer.questionId, answer.topic, answer.selectedIndex ?? null, Number(answer.correct)],
      );
    }
  });
}
