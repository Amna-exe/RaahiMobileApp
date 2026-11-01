import questionData from '../../data/questions.json';

export type CountryCode = 'UK' | 'ON';

export interface QuizQuestion {
  id: string;
  country: CountryCode;
  category: string;
  topic: string;
  text_en: string;
  text_ur: string;
  options_en: [string, string, string, string];
  options_ur: [string, string, string, string];
  correct_index: number;
  explanation_en: string;
  explanation_ur: string;
  source_ref: string;
  source: string;
  source_url?: string;
  review_status?: 'unverified' | 'verified';
  image?: string;
}

export interface QuestionRepository {
  getQuestions(country: CountryCode, topic?: string): Promise<QuizQuestion[]>;
  getTopics(country: CountryCode): string[];
  getQuestionCount(country: CountryCode): number;
  getRandomQuestions(
    country: CountryCode,
    totalQuestions: number,
  ): Promise<QuizQuestion[]>;
}

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  UK: 'United Kingdom',
  ON: 'Ontario, Canada',
};

const questions = questionData as QuizQuestion[];

export class JsonQuestionRepository implements QuestionRepository {
  async getQuestions(
    country: CountryCode,
    topic?: string,
  ): Promise<QuizQuestion[]> {
    const countryQuestions = questions.filter(
      (question) =>
        question.country === country && (!topic || question.topic === topic),
    );

    if (countryQuestions.length === 0) {
      throw new Error(`No questions are available for ${COUNTRY_LABELS[country]}.`);
    }

    return countryQuestions;
  }

  getTopics(country: CountryCode): string[] {
    return [
      ...new Set(
        questions
          .filter((question) => question.country === country)
          .map((question) => question.topic),
      ),
    ];
  }

  getQuestionCount(country: CountryCode): number {
    return questions.filter((question) => question.country === country).length;
  }

  async getRandomQuestions(
    country: CountryCode,
    totalQuestions: number,
  ): Promise<QuizQuestion[]> {
    const pool = await this.getQuestions(country);
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }

    const requestedCount = Math.max(0, Math.floor(totalQuestions));
    return pool.slice(0, Math.min(requestedCount, pool.length));
  }
}

export const questionRepository: QuestionRepository =
  new JsonQuestionRepository();
