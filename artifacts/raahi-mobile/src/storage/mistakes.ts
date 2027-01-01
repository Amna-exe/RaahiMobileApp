import type { CountryCode } from '@/src/data/questionRepository';
import { read, write } from './database';

export type MistakeType = 'mock' | 'practice';

export interface Mistake {
  country: CountryCode;
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  finishedAt: string;
  type: MistakeType;
}

/** Mistakes from practice quizzes and mock tests, one per question, newest first. */
export function loadMistakes(country?: CountryCode | null): Promise<Mistake[]> {
  return read((db) =>
    db.getAllAsync<Mistake>(
      `SELECT q.country, m.question_id AS questionId, m.selected_index AS selectedIndex,
         m.correct_index AS correctIndex, m.finished_at AS finishedAt, m.type
       FROM mistakes m JOIN questions q ON q.id = m.question_id
       WHERE ?1 IS NULL OR q.country = ?1
       ORDER BY m.finished_at DESC, q.sort_order`,
      [country ?? null],
    ),
  );
}

/** Keeps the newest wrong answer to each question. */
export async function saveMistakes(mistakes: Mistake[]): Promise<void> {
  if (mistakes.length === 0) return;
  await write(async (db) => {
    for (const mistake of mistakes) {
      await db.runAsync(
        `INSERT INTO mistakes (question_id, selected_index, correct_index, type, finished_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (question_id) DO UPDATE SET selected_index = excluded.selected_index,
           correct_index = excluded.correct_index, type = excluded.type, finished_at = excluded.finished_at
         WHERE excluded.finished_at >= mistakes.finished_at`,
        [mistake.questionId, mistake.selectedIndex, mistake.correctIndex, mistake.type, mistake.finishedAt],
      );
    }
  });
}

export async function removeMistake(questionId: string): Promise<void> {
  await write((db) => db.runAsync('DELETE FROM mistakes WHERE question_id = ?', [questionId]));
}
