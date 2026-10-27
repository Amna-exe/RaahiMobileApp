import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CountryCode } from '@/src/data/questionRepository';

const ATTEMPTS_KEY = 'raahi.attempts';

export type AttemptType = 'quiz' | 'mock';

export interface ExamAttempt {
  country: CountryCode;
  score: number;
  total: number;
  finishedAt: string;
  type: AttemptType;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeAttempt(value: unknown, index: number): ExamAttempt {
  if (!isRecord(value)) {
    throw new Error(`Attempt ${index + 1} has an invalid format.`);
  }

  const type = value.type === undefined ? 'quiz' : value.type;
  const finishedAt =
    typeof value.finishedAt === 'string'
      ? value.finishedAt
      : typeof value.savedAt === 'string'
        ? value.savedAt
        : '';

  if (
    (value.country !== 'UK' && value.country !== 'ON') ||
    typeof value.score !== 'number' ||
    !Number.isInteger(value.score) ||
    typeof value.total !== 'number' ||
    !Number.isInteger(value.total) ||
    value.total <= 0 ||
    value.score < 0 ||
    value.score > value.total ||
    Number.isNaN(Date.parse(finishedAt)) ||
    (type !== 'quiz' && type !== 'mock')
  ) {
    throw new Error(`Attempt ${index + 1} has invalid values.`);
  }

  return {
    country: value.country,
    score: value.score,
    total: value.total,
    finishedAt,
    type,
  };
}

export async function loadAttempts(): Promise<ExamAttempt[]> {
  const stored = await AsyncStorage.getItem(ATTEMPTS_KEY);
  if (stored === null) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed)) {
    throw new Error('Saved attempts have an invalid format.');
  }

  return parsed.map(normalizeAttempt);
}

export async function saveAttempt(attempt: ExamAttempt): Promise<void> {
  const existing = await loadAttempts();
  const alreadySaved = existing.some(
    (saved) =>
      saved.country === attempt.country &&
      saved.finishedAt === attempt.finishedAt &&
      saved.type === attempt.type,
  );
  if (alreadySaved) return;

  await AsyncStorage.setItem(
    ATTEMPTS_KEY,
    JSON.stringify([attempt, ...existing]),
  );
}
