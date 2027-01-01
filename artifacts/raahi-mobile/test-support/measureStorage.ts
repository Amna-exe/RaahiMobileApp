import { performance } from 'node:perf_hooks';
import questions from '@/data/questions.json';
import { loadAttempts, saveAttempt } from '@/src/storage/attempts';
import { closeDatabase } from '@/src/storage/database';
import { loadTopicProgress } from '@/src/storage/topicProgress';
import { resetStorage } from './resetStorage';

/**
 * Times the real storage code with a heavy history. Run with `pnpm run measure`.
 * It uses this computer's SQLite, so the numbers compare versions of the code.
 * They are not phone timings.
 */
const ATTEMPTS = 500;
const RUNS = 21;
const bank = questions.filter((question) => question.country === 'UK');

async function median(work: () => Promise<unknown>) {
  const times: number[] = [];
  for (let run = 0; run < RUNS; run += 1) {
    const start = performance.now();
    await work();
    times.push(performance.now() - start);
  }
  return Number(times.sort((a, b) => a - b)[Math.floor(RUNS / 2)].toFixed(2));
}

const attempt = (index: number) => ({
  country: 'UK' as const,
  type: 'quiz' as const,
  score: 9,
  total: 10,
  finishedAt: new Date(Date.UTC(2027, 0, 1, 0, index)).toISOString(),
  answers: Array.from({ length: 10 }, (_, position) => {
    const question = bank[(index + position) % bank.length];
    return { questionId: question.id, topic: question.topic, correct: position > 0, selectedIndex: 0 };
  }),
});

it(`measures ${ATTEMPTS} saved quizzes`, async () => {
  await resetStorage();
  const start = performance.now();
  await loadAttempts();
  const firstOpen = Number((performance.now() - start).toFixed(2));
  for (let index = 0; index < ATTEMPTS; index += 1) await saveAttempt(attempt(index));
  let next = ATTEMPTS;
  const results = {
    'First open: create tables and copy questions (one run)': firstOpen,
    'Reopen and list attempts': await median(async () => {
      await closeDatabase();
      await loadAttempts();
    }),
    'List attempts': await median(loadAttempts),
    'Topic progress': await median(() => loadTopicProgress('UK')),
    'Save one 10-question quiz': await median(() => saveAttempt(attempt(next++))),
  };
  expect((await loadAttempts()).length).toBe(ATTEMPTS + RUNS);
  process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
});
