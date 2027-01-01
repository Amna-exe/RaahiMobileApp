import { QUICK_QUIZ_SIZE } from '@/src/config/practice';
import type { QuizQuestion } from '@/src/data/questionRepository';
import { shuffle } from '@/src/utils/random';

export type QuizMode = 'quick' | 'topic' | 'mistakes' | 'bookmarks' | 'question';

export interface QuizRequest {
  mode: QuizMode;
  topic?: string;
  /** Saved question ids, for the mistakes, bookmarks and single-question modes. */
  questionIds?: string[];
}

const MODES: QuizMode[] = ['quick', 'topic', 'mistakes', 'bookmarks', 'question'];

export function parseQuizMode(value: unknown): QuizMode | null {
  return MODES.find((mode) => mode === value) ?? null;
}

/** The single place that decides which questions a practice quiz contains. */
export function selectQuizQuestions(
  bank: readonly QuizQuestion[],
  request: QuizRequest,
  random: () => number = Math.random,
): QuizQuestion[] {
  if (request.mode === 'quick') return shuffle(bank, random).slice(0, QUICK_QUIZ_SIZE);
  if (request.mode === 'topic') {
    return shuffle(bank.filter((question) => question.topic === request.topic), random);
  }
  const ids = new Set(request.questionIds ?? []);
  return bank.filter((question) => ids.has(question.id));
}
