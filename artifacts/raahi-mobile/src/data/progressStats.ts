import type { CountryCode } from './questionRepository';
import type { ExamAttempt } from '@/src/storage/attempts';

export function getProgressStats(
  attempts: ExamAttempt[],
  country: CountryCode | null,
) {
  const filtered = country ? attempts.filter((attempt) => attempt.country === country) : [];
  const answered = filtered.reduce((sum, attempt) => sum + (Number(attempt.total) || 0), 0);
  const correct = filtered.reduce((sum, attempt) => sum + (Number(attempt.score) || 0), 0);
  const accuracy = answered > 0 ? Math.max(0, Math.min(100, Math.round((correct / answered) * 100) || 0)) : 0;
  return { attempts: filtered, answered, correct, accuracy };
}
