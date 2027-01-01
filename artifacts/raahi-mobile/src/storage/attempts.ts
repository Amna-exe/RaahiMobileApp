import type { CountryCode } from '@/src/data/questionRepository';
import { readList, updateList } from './jsonList';

const ATTEMPTS_KEY = 'raahi.attempts';

export type AttemptType = 'quiz' | 'mock';

export interface AttemptAnswer {
  questionId: string;
  topic: string;
  correct: boolean;
}

export interface ExamAttempt {
  country: CountryCode;
  score: number;
  total: number;
  finishedAt: string;
  type: AttemptType;
  /** Missing on attempts saved before answers were tracked. */
  answers?: AttemptAnswer[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseAnswers(value: unknown): AttemptAnswer[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter(
    (item): item is AttemptAnswer =>
      isRecord(item) &&
      typeof item.questionId === 'string' &&
      typeof item.topic === 'string' &&
      typeof item.correct === 'boolean',
  );
}

function parseAttempt(value: unknown): ExamAttempt | null {
  if (!isRecord(value)) return null;

  const type = value.type === undefined ? 'quiz' : value.type;
  // Early versions stored the time as savedAt.
  const finishedAt = value.finishedAt ?? value.savedAt;

  if (
    (value.country !== 'UK' && value.country !== 'ON') ||
    typeof value.score !== 'number' ||
    !Number.isInteger(value.score) ||
    typeof value.total !== 'number' ||
    !Number.isInteger(value.total) ||
    value.total <= 0 ||
    value.score < 0 ||
    value.score > value.total ||
    typeof finishedAt !== 'string' ||
    Number.isNaN(Date.parse(finishedAt)) ||
    (type !== 'quiz' && type !== 'mock')
  ) {
    return null;
  }

  const answers = parseAnswers(value.answers);
  return {
    country: value.country,
    score: value.score,
    total: value.total,
    finishedAt,
    type,
    ...(answers ? { answers } : {}),
  };
}

export async function loadAttempts(): Promise<ExamAttempt[]> {
  return readList(ATTEMPTS_KEY, parseAttempt);
}

export async function saveAttempt(attempt: ExamAttempt): Promise<void> {
  await updateList(ATTEMPTS_KEY, parseAttempt, (existing) => {
    const alreadySaved = existing.some(
      (saved) =>
        saved.country === attempt.country &&
        saved.finishedAt === attempt.finishedAt &&
        saved.type === attempt.type,
    );
    return alreadySaved ? existing : [attempt, ...existing];
  });
}
