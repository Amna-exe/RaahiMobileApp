import type { CountryCode } from '@/src/data/questionRepository';

export interface ExamConfig {
  totalQuestions: number;
  minutes: number | null;
  passMarkPercent: number;
}

// These values must be verified against official sources before release.
export const EXAM_CONFIGS: Record<CountryCode, ExamConfig> = {
  UK: {
    totalQuestions: 50,
    minutes: 57,
    passMarkPercent: 86,
  },
  ON: {
    totalQuestions: 40,
    minutes: null,
    passMarkPercent: 80,
  },
};
