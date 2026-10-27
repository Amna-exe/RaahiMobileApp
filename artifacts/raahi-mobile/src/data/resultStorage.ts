import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CountryCode } from './questionRepository';

const LAST_RESULT_KEY = 'raahi:last-result';

export interface LastQuizResult {
  country: CountryCode;
  score: number;
  total: number;
  savedAt: string;
}

function isLastQuizResult(value: unknown): value is LastQuizResult {
  if (typeof value !== 'object' || value === null) return false;

  const result = value as Record<string, unknown>;
  return (
    (result.country === 'UK' || result.country === 'ON') &&
    typeof result.score === 'number' &&
    Number.isInteger(result.score) &&
    typeof result.total === 'number' &&
    Number.isInteger(result.total) &&
    result.score >= 0 &&
    result.total > 0 &&
    result.score <= result.total &&
    typeof result.savedAt === 'string' &&
    !Number.isNaN(Date.parse(result.savedAt))
  );
}

export async function loadLastResult(): Promise<LastQuizResult | null> {
  const stored = await AsyncStorage.getItem(LAST_RESULT_KEY);
  if (stored === null) return null;

  const parsed: unknown = JSON.parse(stored);
  if (!isLastQuizResult(parsed)) {
    throw new Error('The saved quiz result has an invalid format.');
  }

  return parsed;
}

export async function saveLastResult(result: LastQuizResult): Promise<void> {
  await AsyncStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
}
