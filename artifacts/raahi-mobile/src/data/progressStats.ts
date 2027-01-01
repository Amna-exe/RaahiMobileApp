import type { CountryCode, QuizQuestion } from './questionRepository';
import type { ExamAttempt } from '@/src/storage/attempts';

/** Readiness looks at this many of the latest attempts. */
export const READINESS_ATTEMPTS = 5;
const MASTERED_PERCENT = 80;

export type ReadinessLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type TopicStatus = 'Not started' | 'In progress' | 'Mastered';

export interface TopicProgress {
  topic: string;
  questionCount: number;
  answered: number;
  correct: number;
  /** Share of the topic's questions whose latest answer was right, 0 to 100. */
  percent: number;
  status: TopicStatus;
}

function percent(part: number, whole: number): number {
  return whole > 0 ? Math.max(0, Math.min(100, Math.round((part / whole) * 100))) : 0;
}

function newestFirst(attempts: readonly ExamAttempt[]): ExamAttempt[] {
  return [...attempts].sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt));
}

function totals(attempts: readonly ExamAttempt[]) {
  const answered = attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const correct = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
  return { answered, correct, accuracy: percent(correct, answered) };
}

export function getProgressStats(attempts: ExamAttempt[], country: CountryCode | null) {
  const filtered = country ? attempts.filter((attempt) => attempt.country === country) : [];
  return { attempts: newestFirst(filtered), ...totals(filtered) };
}

/** Progress per topic, using only the latest answer to each question. */
export function getTopicProgress(
  attempts: readonly ExamAttempt[],
  bank: readonly QuizQuestion[],
): TopicProgress[] {
  const latest = new Map<string, boolean>();
  for (const attempt of newestFirst(attempts)) {
    for (const answer of attempt.answers ?? []) {
      if (!latest.has(answer.questionId)) latest.set(answer.questionId, answer.correct);
    }
  }

  const topics = new Map<string, { questionCount: number; answered: number; correct: number }>();
  for (const question of bank) {
    const entry = topics.get(question.topic) ?? { questionCount: 0, answered: 0, correct: 0 };
    entry.questionCount += 1;
    if (latest.has(question.id)) entry.answered += 1;
    if (latest.get(question.id)) entry.correct += 1;
    topics.set(question.topic, entry);
  }

  return [...topics].map(([topic, entry]) => {
    const topicPercent = percent(entry.correct, entry.questionCount);
    const status: TopicStatus =
      entry.answered === 0
        ? 'Not started'
        : topicPercent >= MASTERED_PERCENT
          ? 'Mastered'
          : 'In progress';
    return { topic, ...entry, percent: topicPercent, status };
  });
}

/**
 * Readiness estimate: accuracy over the latest attempts, reduced when topics
 * are still untouched. With no topic covered the accuracy counts for half;
 * with every topic covered it counts in full.
 */
export function getReadiness(
  attempts: ExamAttempt[],
  country: CountryCode | null,
  bank: readonly QuizQuestion[],
) {
  const stats = getProgressStats(attempts, country);
  const recent = stats.attempts.slice(0, READINESS_ATTEMPTS);
  const recentAccuracy = totals(recent).accuracy;
  const topics = getTopicProgress(stats.attempts, bank);
  const topicsCovered = topics.filter((topic) => topic.answered > 0).length;
  const coverage = topics.length > 0 ? topicsCovered / topics.length : 0;
  const score = Math.round(recentAccuracy * (0.5 + 0.5 * coverage));
  const level: ReadinessLevel = score >= 80 ? 'HIGH' : score >= 60 ? 'MEDIUM' : 'LOW';
  return {
    score,
    level,
    label: { LOW: 'Keep practising', MEDIUM: 'Getting there', HIGH: 'Looking strong' }[level],
    recentCount: recent.length,
    recentAccuracy,
    topicsCovered,
    topicCount: topics.length,
  };
}
