import { getProgressStats, getReadiness, toTopicProgress } from '@/src/data/progressStats';
import type { ExamAttempt } from '@/src/storage/attempts';

const counts = (topic: string, questionCount: number, answered: number, correct: number) =>
  toTopicProgress({ topic, questionCount, answered, correct });
const ONE_OF_TWO = [counts('Signs', 5, 1, 1), counts('Parking', 1, 0, 0)];
const BOTH = [counts('Signs', 5, 1, 1), counts('Parking', 1, 1, 1)];

const attempt = (day: number, score: number, total: number, extra: Partial<ExamAttempt> = {}): ExamAttempt => ({
  country: 'UK',
  type: 'quiz',
  finishedAt: new Date(2027, 0, day).toISOString(),
  score,
  total,
  ...extra,
});

describe('topic status', () => {
  it.each([
    [0, 0, 0, 'Not started'],
    [1, 0, 0, 'In progress'],
    [5, 3, 60, 'In progress'],
    [5, 4, 80, 'Mastered'],
  ])('with %i answered and %i correct of 5 is %i%%, %s', (answered, correct, percent, status) => {
    expect(counts('Signs', 5, answered, correct)).toMatchObject({ percent, status });
  });
});

describe('readiness', () => {
  it('is zero without attempts or without a country', () => {
    expect(getReadiness([], 'UK', ONE_OF_TWO)).toMatchObject({ score: 0, level: 'LOW', recentCount: 0 });
    expect(getReadiness([attempt(1, 1, 1)], null, ONE_OF_TWO).score).toBe(0);
  });

  it('lowers the score while topics are untouched', () => {
    expect(getReadiness([attempt(1, 1, 1)], 'UK', ONE_OF_TWO)).toMatchObject({ score: 75, topicsCovered: 1, topicCount: 2 });
    expect(getReadiness([attempt(1, 2, 2)], 'UK', BOTH)).toMatchObject({ score: 100, level: 'HIGH' });
  });

  it('uses only the five latest attempts for accuracy', () => {
    const attempts = [
      attempt(1, 0, 2),
      ...[2, 3, 4, 5, 6].map((day) => attempt(day, 1, 1)),
    ];
    expect(getReadiness(attempts, 'UK', BOTH)).toMatchObject({ recentCount: 5, recentAccuracy: 100 });
  });

  it.each([
    [59, 'LOW'],
    [60, 'MEDIUM'],
    [79, 'MEDIUM'],
    [80, 'HIGH'],
  ])('labels %i as %s', (score, level) => {
    const full = attempt(1, score, 100);
    expect(getReadiness([full], 'UK', BOTH)).toMatchObject({ score, level });
  });

  it('ignores attempts for the other country', () => {
    const ontario = attempt(1, 1, 1, { country: 'ON' });
    expect(getProgressStats([ontario], 'UK').attempts).toHaveLength(0);
    expect(getReadiness([ontario], 'UK', BOTH).score).toBe(0);
  });
});
