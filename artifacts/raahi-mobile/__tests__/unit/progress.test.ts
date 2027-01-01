import { getProgressStats, getReadiness, getTopicProgress } from '@/src/data/progressStats';
import type { QuizQuestion } from '@/src/data/questionRepository';
import type { ExamAttempt } from '@/src/storage/attempts';

const bank = [
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `S${n}`, topic: 'Signs' })),
  { id: 'P1', topic: 'Parking' },
] as QuizQuestion[];

function attempt(day: number, results: Record<string, boolean>, extra: Partial<ExamAttempt> = {}): ExamAttempt {
  const answers = Object.entries(results).map(([questionId, correct]) => ({
    questionId,
    topic: bank.find((question) => question.id === questionId)?.topic ?? '',
    correct,
  }));
  return {
    country: 'UK',
    type: 'quiz',
    finishedAt: new Date(2027, 0, day).toISOString(),
    score: answers.filter((answer) => answer.correct).length,
    total: answers.length,
    answers,
    ...extra,
  };
}

describe('topic progress', () => {
  const signs = (attempts: ExamAttempt[]) => getTopicProgress(attempts, bank).find((item) => item.topic === 'Signs');

  it('starts at zero', () => {
    expect(signs([])).toMatchObject({ questionCount: 5, percent: 0, status: 'Not started' });
  });

  it('becomes mastered at exactly 80%', () => {
    expect(signs([attempt(1, { S1: true, S2: true, S3: true })])).toMatchObject({ percent: 60, status: 'In progress' });
    expect(signs([attempt(1, { S1: true, S2: true, S3: true, S4: true })])).toMatchObject({ percent: 80, status: 'Mastered' });
  });

  it('is in progress after only wrong answers', () => {
    expect(signs([attempt(1, { S1: false })])).toMatchObject({ percent: 0, answered: 1, status: 'In progress' });
  });

  it('uses the latest answer whatever order attempts are stored in', () => {
    const older = attempt(1, { S1: true });
    const newer = attempt(2, { S1: false });
    expect(signs([older, newer])?.correct).toBe(0);
    expect(signs([newer, older])?.correct).toBe(0);
  });

  it('accepts old attempts without answers and ids no longer in the bank', () => {
    const old = { ...attempt(1, {}), score: 3, total: 5, answers: undefined };
    expect(signs([old, attempt(2, { gone: true })])).toMatchObject({ answered: 0, status: 'Not started' });
  });
});

describe('readiness', () => {
  it('is zero without attempts or without a country', () => {
    expect(getReadiness([], 'UK', bank)).toMatchObject({ score: 0, level: 'LOW', recentCount: 0 });
    expect(getReadiness([attempt(1, { S1: true })], null, bank).score).toBe(0);
  });

  it('lowers the score while topics are untouched', () => {
    expect(getReadiness([attempt(1, { S1: true })], 'UK', bank)).toMatchObject({ score: 75, topicsCovered: 1, topicCount: 2 });
    expect(getReadiness([attempt(1, { S1: true, P1: true })], 'UK', bank)).toMatchObject({ score: 100, level: 'HIGH' });
  });

  it('uses only the five latest attempts for accuracy', () => {
    const attempts = [
      attempt(1, { S1: false, P1: false }),
      ...[2, 3, 4, 5, 6].map((day) => attempt(day, { S1: true })),
    ];
    expect(getReadiness(attempts, 'UK', bank)).toMatchObject({ recentCount: 5, recentAccuracy: 100 });
  });

  it.each([
    [59, 'LOW'],
    [60, 'MEDIUM'],
    [79, 'MEDIUM'],
    [80, 'HIGH'],
  ])('labels %i as %s', (score, level) => {
    const full = attempt(1, { S1: true, P1: true }, { score, total: 100 });
    expect(getReadiness([full], 'UK', bank)).toMatchObject({ score, level });
  });

  it('ignores attempts for the other country', () => {
    const ontario = attempt(1, { S1: true }, { country: 'ON' });
    expect(getProgressStats([ontario], 'UK').attempts).toHaveLength(0);
    expect(getReadiness([ontario], 'UK', bank).score).toBe(0);
  });
});
