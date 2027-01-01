import type { QuizQuestion } from '@/src/data/questionRepository';
import type { AttemptAnswer } from '@/src/storage/attempts';

/** Stored in place of an option index when a question was left blank. */
export const UNANSWERED = -1;

export interface TopicResult {
  topic: string;
  score: number;
  total: number;
}

export interface MissedQuestion {
  question: QuizQuestion;
  selectedIndex: number;
}

export interface MockScore {
  score: number;
  percentage: number;
  passed: boolean;
  topicResults: TopicResult[];
  /** Wrong and unanswered questions, in test order. */
  missed: MissedQuestion[];
  answers: AttemptAnswer[];
}

export function scoreMock(
  questions: readonly QuizQuestion[],
  selected: readonly number[],
  passMarkPercent: number,
): MockScore {
  const topics = new Map<string, TopicResult>();
  const missed: MissedQuestion[] = [];
  const answers = questions.map((question, index) => {
    const selectedIndex = selected[index] ?? UNANSWERED;
    const correct = selectedIndex === question.correct_index;
    const topic = topics.get(question.topic) ?? { topic: question.topic, score: 0, total: 0 };
    topics.set(question.topic, {
      ...topic,
      score: topic.score + (correct ? 1 : 0),
      total: topic.total + 1,
    });
    if (!correct) missed.push({ question, selectedIndex });
    return {
      questionId: question.id,
      topic: question.topic,
      correct,
      ...(selectedIndex === UNANSWERED ? {} : { selectedIndex }),
    };
  });

  const score = questions.length - missed.length;
  const exactPercentage = questions.length > 0 ? (score / questions.length) * 100 : 0;
  return {
    score,
    percentage: Math.round(exactPercentage * 10) / 10,
    passed: questions.length > 0 && exactPercentage >= passMarkPercent,
    topicResults: [...topics.values()],
    missed,
    answers,
  };
}
