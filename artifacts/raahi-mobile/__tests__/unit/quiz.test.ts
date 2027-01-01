import { QUICK_QUIZ_SIZE } from '@/src/config/practice';
import { EXAM_CONFIGS, passTarget } from '@/src/config/exams';
import { questionRepository, type QuizQuestion } from '@/src/data/questionRepository';
import { scoreMock, UNANSWERED } from '@/src/quiz/mockScoring';
import { parseQuizMode, selectQuizQuestions } from '@/src/quiz/selection';
import { shuffle } from '@/src/utils/random';

let uk: QuizQuestion[];
beforeAll(async () => {
  uk = await questionRepository.getQuestions('UK');
});

describe('question selection', () => {
  it('limits a quick quiz to ten different questions', () => {
    const selected = selectQuizQuestions(uk, { mode: 'quick' });
    expect(selected).toHaveLength(QUICK_QUIZ_SIZE);
    expect(new Set(selected.map((question) => question.id)).size).toBe(QUICK_QUIZ_SIZE);
  });

  it('uses every question when the bank is smaller than a quick quiz', () => {
    expect(selectQuizQuestions(uk.slice(0, 3), { mode: 'quick' })).toHaveLength(3);
    expect(selectQuizQuestions([], { mode: 'quick' })).toEqual([]);
  });

  it('keeps a topic quiz inside its topic', () => {
    const topic = uk[0].topic;
    const selected = selectQuizQuestions(uk, { mode: 'topic', topic });
    expect(selected).toHaveLength(uk.filter((question) => question.topic === topic).length);
    expect(selected.every((question) => question.topic === topic)).toBe(true);
  });

  it('returns nothing for an unknown topic instead of the whole bank', () => {
    expect(selectQuizQuestions(uk, { mode: 'topic', topic: 'No such topic' })).toEqual([]);
    expect(selectQuizQuestions(uk, { mode: 'topic' })).toEqual([]);
  });

  it.each(['mistakes', 'bookmarks', 'question'] as const)('uses only saved ids in %s mode', (mode) => {
    const questionIds = [uk[2].id, uk[5].id, 'deleted-question'];
    expect(selectQuizQuestions(uk, { mode, questionIds }).map((question) => question.id)).toEqual([uk[2].id, uk[5].id]);
    expect(selectQuizQuestions(uk, { mode })).toEqual([]);
  });

  it('rejects unknown modes', () => {
    expect(parseQuizMode('topic')).toBe('topic');
    expect(parseQuizMode('everything')).toBeNull();
    expect(parseQuizMode(undefined)).toBeNull();
  });

  it('shuffles without losing items or changing the input', () => {
    const input = [1, 2, 3, 4];
    expect(shuffle(input, () => 0)).toEqual([2, 3, 4, 1]);
    expect(input).toEqual([1, 2, 3, 4]);
  });
});

describe('mock scoring', () => {
  const answersWith = (correct: number, questions: QuizQuestion[]) =>
    questions.map((question, index) => (index < correct ? question.correct_index : (question.correct_index + 1) % 4));

  // A 25-question set makes 80% exactly reachable (20 of 25).
  it.each([
    [19, false],
    [20, true],
    [25, true],
    [0, false],
  ])('at an 80%% pass mark, %i of 25 passes: %s', (correct, passed) => {
    const questions = uk.slice(0, 25);
    const result = scoreMock(questions, answersWith(correct, questions), 80);
    expect(result.score).toBe(correct);
    expect(result.passed).toBe(passed);
    expect(result.missed).toHaveLength(25 - correct);
  });

  it('does not pass a score that only rounds up to the pass mark', () => {
    const seven = uk.slice(0, 7);
    // 6 of 7 is 85.714%, shown as 85.7 and below 86.
    const result = scoreMock(seven, answersWith(6, seven), 86);
    expect(result.percentage).toBe(85.7);
    expect(result.passed).toBe(false);
  });

  it('agrees with the pass target shown before the test', () => {
    for (const config of Object.values(EXAM_CONFIGS)) {
      for (const count of [14, 44, config.totalQuestions]) {
        const questions = Array.from({ length: count }, (_, index) => uk[index % uk.length]);
        const target = passTarget(config, count);
        expect(scoreMock(questions, answersWith(target, questions), config.passMarkPercent).passed).toBe(true);
        expect(scoreMock(questions, answersWith(target - 1, questions), config.passMarkPercent).passed).toBe(false);
      }
    }
  });

  it('matches the published UK pass mark of 43 out of 50', () => {
    expect(passTarget(EXAM_CONFIGS.UK, 50)).toBe(43);
  });

  it('counts blanks and missing answers as wrong', () => {
    const two = uk.slice(0, 2);
    const result = scoreMock(two, [UNANSWERED], 80);
    expect(result.score).toBe(0);
    expect(result.missed.map((item) => item.selectedIndex)).toEqual([UNANSWERED, UNANSWERED]);
  });

  it('handles an empty test', () => {
    expect(scoreMock([], [], 80)).toMatchObject({ score: 0, percentage: 0, passed: false });
  });
});
