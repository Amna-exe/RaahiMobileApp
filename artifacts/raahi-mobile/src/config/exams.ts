import type { CountryCode } from '@/src/data/questionRepository';

export interface ExamConfig {
  name: string;
  totalQuestions: number;
  minutes: number | null;
  passMarkPercent: number;
  /** How the real test differs from this mock. Shown before the mock starts. */
  note: string;
  sourceRef: string;
  sourceUrl: string;
}

// Checked against the linked pages on 1 January 2027.
export const EXAM_CONFIGS: Record<CountryCode, ExamConfig> = {
  UK: {
    name: 'UK car theory test',
    totalQuestions: 50,
    minutes: 57,
    passMarkPercent: 86,
    note: 'The real test also has a hazard perception part, which Raahi does not include.',
    sourceRef: 'GOV.UK, theory test multiple-choice questions',
    sourceUrl: 'https://www.gov.uk/theory-test/multiple-choice-questions',
  },
  ON: {
    name: 'Ontario G1 knowledge test',
    // DriveTest publishes the pass mark and that the test is untimed, but not the
    // number of questions. 40 comes from an unofficial guide (g1.ca).
    totalQuestions: 40,
    minutes: null,
    passMarkPercent: 80,
    note: 'The real test has separate sections, including road signs. Raahi has no road sign questions yet, and the 40-question length comes from an unofficial guide.',
    sourceRef: 'DriveTest, knowledge tests',
    sourceUrl: 'https://drivetest.ca/tests/knowledge-tests/',
  },
};

/** Correct answers needed to pass a mock of the given length. */
export function passTarget(config: ExamConfig, questionCount: number): number {
  return Math.ceil((questionCount * config.passMarkPercent) / 100);
}
