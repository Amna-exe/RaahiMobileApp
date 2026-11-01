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

export interface PracticeMistake {
  country: CountryCode;
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  finishedAt: string;
  type: 'practice';
}

type StoredMistake = MockMistake | PracticeMistake;

function isStoredMistake(value: unknown): value is StoredMistake {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    (record.country === 'UK' || record.country === 'ON') &&
    typeof record.questionId === 'string' &&
    Number.isInteger(record.selectedIndex) &&
    Number.isInteger(record.correctIndex) &&
    typeof record.finishedAt === 'string' &&
    !Number.isNaN(Date.parse(record.finishedAt)) &&
    (record.type === 'mock' || record.type === 'practice')
  );
}

export async function loadMockMistakes(): Promise<MockMistake[]> {
  const mistakes = await loadMistakes();
  return mistakes.filter((mistake): mistake is MockMistake => mistake.type === 'mock');
}

async function loadMistakes(): Promise<StoredMistake[]> {
  const stored = await AsyncStorage.getItem(MISTAKES_KEY);
  if (stored === null) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isStoredMistake)) {
    throw new Error('Saved mistakes have an invalid format.');
  }

  return parsed;
}

export async function saveMockMistakes(
  mistakes: MockMistake[],
): Promise<void> {
  if (mistakes.length === 0) return;

  const existing = await loadMistakes();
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

export async function savePracticeMistake(
  mistake: PracticeMistake,
): Promise<void> {
  const existing = await loadMistakes();
  const alreadySaved = existing.some(
    (saved) =>
      saved.type === 'practice' &&
      saved.country === mistake.country &&
      saved.questionId === mistake.questionId,
  );
  if (alreadySaved) return;

  await AsyncStorage.setItem(
    MISTAKES_KEY,
    JSON.stringify([mistake, ...existing]),
  );
}
