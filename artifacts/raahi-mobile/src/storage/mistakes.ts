import type { CountryCode } from '@/src/data/questionRepository';
import { readList, updateList } from './jsonList';

const MISTAKES_KEY = 'raahi.mistakes';

export type MistakeType = 'mock' | 'practice';

export interface Mistake {
  country: CountryCode;
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  finishedAt: string;
  type: MistakeType;
}

function parseMistake(value: unknown): Mistake | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  const valid =
    (record.country === 'UK' || record.country === 'ON') &&
    typeof record.questionId === 'string' &&
    Number.isInteger(record.selectedIndex) &&
    Number.isInteger(record.correctIndex) &&
    typeof record.finishedAt === 'string' &&
    !Number.isNaN(Date.parse(record.finishedAt)) &&
    (record.type === 'mock' || record.type === 'practice');
  return valid ? (value as Mistake) : null;
}

function sameQuestion(a: Mistake, b: Mistake): boolean {
  return a.country === b.country && a.questionId === b.questionId;
}

/** One entry per question, newest first. */
function latestPerQuestion(mistakes: Mistake[]): Mistake[] {
  return [...mistakes]
    .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt))
    .filter((item, index, all) => all.findIndex((other) => sameQuestion(item, other)) === index);
}

/** Mistakes from practice quizzes and mock tests, one entry per question. */
export async function loadMistakes(country?: CountryCode | null): Promise<Mistake[]> {
  const mistakes = latestPerQuestion(await readList(MISTAKES_KEY, parseMistake));
  return country ? mistakes.filter((mistake) => mistake.country === country) : mistakes;
}

export async function saveMistakes(mistakes: Mistake[]): Promise<void> {
  if (mistakes.length === 0) return;
  await updateList(MISTAKES_KEY, parseMistake, (existing) =>
    latestPerQuestion([...mistakes, ...existing]),
  );
}

export async function removeMistake(country: CountryCode, questionId: string): Promise<void> {
  await updateList(MISTAKES_KEY, parseMistake, (existing) => {
    const next = existing.filter(
      (mistake) => mistake.country !== country || mistake.questionId !== questionId,
    );
    return next.length === existing.length ? existing : next;
  });
}
