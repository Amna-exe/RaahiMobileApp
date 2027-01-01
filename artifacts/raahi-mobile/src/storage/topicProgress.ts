import { toTopicProgress, type TopicProgress } from '@/src/data/progressStats';
import type { CountryCode } from '@/src/data/questionRepository';
import { read } from './database';

/** Progress per topic, using only the latest answer to each question. */
export async function loadTopicProgress(country: CountryCode): Promise<TopicProgress[]> {
  const rows = await read((db) =>
    db.getAllAsync<Parameters<typeof toTopicProgress>[0]>(
      `SELECT topic, question_count AS questionCount, answered, correct
       FROM topic_progress WHERE country = ? ORDER BY sort_order`,
      [country],
    ),
  );
  return rows.map(toTopicProgress);
}
