import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CountryCode } from '@/src/data/questionRepository';

const MISTAKES_KEY = 'raahi.mistakes';

export interface MockMistake {
  country: CountryCode;
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  finishedAt: string;
  type: 'mock';
}

function isMockMistake(value: unknown): value is MockMistake {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    (record.country === 'UK' || record.country === 'ON') &&
    typeof record.questionId === 'string' &&
    Number.isInteger(record.selectedIndex) &&
    Number.isInteger(record.correctIndex) &&
    typeof record.finishedAt === 'string' &&
    !Number.isNaN(Date.parse(record.finishedAt)) &&
    record.type === 'mock'
  );
}

export async function loadMockMistakes(): Promise<MockMistake[]> {
  const stored = await AsyncStorage.getItem(MISTAKES_KEY);
  if (stored === null) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isMockMistake)) {
    throw new Error('Saved mock mistakes have an invalid format.');
  }

  return parsed;
}

export async function saveMockMistakes(
  mistakes: MockMistake[],
): Promise<void> {
  if (mistakes.length === 0) return;

  const existing = await loadMockMistakes();
  const merged = [...existing];
  for (const mistake of mistakes) {
    const alreadySaved = merged.some(
      (saved) =>
        saved.country === mistake.country &&
        saved.questionId === mistake.questionId &&
        saved.finishedAt === mistake.finishedAt,
    );
    if (!alreadySaved) merged.unshift(mistake);
  }

  await AsyncStorage.setItem(MISTAKES_KEY, JSON.stringify(merged));
}
