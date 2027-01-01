import { inTransaction, type Database } from './types';

/** A question as written in data/questions.json. */
export interface BundledQuestion {
  id: string;
  country: string;
  topic: string;
  text_en: string;
  text_ur: string;
  options_en: string[];
  options_ur: string[];
  correct_index: number;
  explanation_en: string;
  explanation_ur: string;
  source: string;
  source_ref: string;
  source_url?: string;
  review_status?: string;
}

function fingerprint(text: string): string {
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0;
  }
  return `${text.length}-${hash}`;
}

/**
 * Copies the questions shipped with the app into the database when they have
 * changed. A question that is no longer shipped is switched off, not deleted,
 * because saved answers refer to it.
 */
export async function syncQuestions(db: Database, questions: readonly BundledQuestion[]): Promise<void> {
  const version = fingerprint(JSON.stringify(questions));
  const [saved] = await db.getAllAsync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'question_bank'",
    [],
  );
  if (saved?.value === version) return;

  await inTransaction(db, async () => {
    await db.runAsync('UPDATE questions SET active = 0', []);
    for (const [order, question] of questions.entries()) {
      await db.runAsync(
        `INSERT INTO questions (id, country, topic, text_en, text_ur, correct_index, explanation_en,
           explanation_ur, source, source_ref, source_url, verification_status, sort_order, active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON CONFLICT (id) DO UPDATE SET country = excluded.country, topic = excluded.topic,
           text_en = excluded.text_en, text_ur = excluded.text_ur, correct_index = excluded.correct_index,
           explanation_en = excluded.explanation_en, explanation_ur = excluded.explanation_ur,
           source = excluded.source, source_ref = excluded.source_ref, source_url = excluded.source_url,
           verification_status = excluded.verification_status, sort_order = excluded.sort_order, active = 1`,
        [
          question.id, question.country, question.topic, question.text_en, question.text_ur,
          question.correct_index, question.explanation_en, question.explanation_ur, question.source,
          question.source_ref, question.source_url || null, question.review_status ?? 'unverified', order,
        ],
      );
      for (const [position, text] of question.options_en.entries()) {
        await db.runAsync(
          `INSERT INTO question_options (question_id, position, text_en, text_ur) VALUES (?, ?, ?, ?)
           ON CONFLICT (question_id, position) DO UPDATE SET text_en = excluded.text_en, text_ur = excluded.text_ur`,
          [question.id, position, text, question.options_ur[position]],
        );
      }
    }
    await db.runAsync(
      `INSERT INTO app_meta (key, value) VALUES ('question_bank', ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [version],
    );
  });
}
