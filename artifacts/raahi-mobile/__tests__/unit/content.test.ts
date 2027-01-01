import { parseCountry, questionRepository } from '@/src/data/questionRepository';
import { ruleRepository } from '@/src/data/ruleRepository';
import { translate, type TranslationValues } from '@/src/i18n/translate';
import { daysUntil, isValidTestDate, testDateLabel } from '@/src/utils/testDate';

describe('question repository', () => {
  it('separates countries and topics', async () => {
    for (const country of ['UK', 'ON'] as const) {
      const questions = await questionRepository.getQuestions(country);
      expect(questions).toHaveLength(questionRepository.getQuestionCount(country));
      expect(questions.every((question) => question.country === country)).toBe(true);
      expect(questionRepository.getTopics(country)).toEqual([...new Set(questions.map((question) => question.topic))]);
    }
  });

  it('fails clearly for a topic with no questions', async () => {
    await expect(questionRepository.getQuestions('UK', 'No such topic')).rejects.toThrow('No questions');
  });

  it('finds questions by id in order and skips unknown ids', async () => {
    const [first, second] = await questionRepository.getQuestions('ON');
    expect(questionRepository.getQuestionsByIds([second.id, 'missing', first.id])).toEqual([second, first]);
  });

  it('bounds the number of random questions', async () => {
    const count = questionRepository.getQuestionCount('ON');
    expect(await questionRepository.getRandomQuestions('ON', 999)).toHaveLength(count);
    expect(await questionRepository.getRandomQuestions('ON', -1)).toEqual([]);
    expect(await questionRepository.getRandomQuestions('ON', 2.9)).toHaveLength(2);
  });

  it('accepts only supported countries', () => {
    expect(parseCountry('UK')).toBe('UK');
    for (const value of ['uk', '', undefined, null, ['UK', 'ON']]) expect(parseCountry(value)).toBeNull();
  });
});

describe('comparison cards', () => {
  const rules = [...ruleRepository.getRules('UK'), ...ruleRepository.getRules('ON')];

  it('has both sides and an explanation in both languages', () => {
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      for (const field of ['pakistan', 'local', 'tip'] as const) {
        expect(rule[`${field}_en`].trim()).not.toBe('');
        expect(rule[`${field}_ur`]).toMatch(/[\u0600-\u06FF]/);
      }
    }
  });

  it('never marks the Pakistani side as checked, and links the local side to an official site', () => {
    for (const rule of rules) {
      expect(rule.pakistan_status).toBe('general_observation');
      expect(rule.local_source_url).toMatch(rule.country === 'UK' ? /^https:\/\/www\.gov\.uk\// : /^https:\/\/www\.ontario\.ca\//);
      expect(Date.parse(rule.local_checked_on)).not.toBeNaN();
    }
  });

  it('keeps one tip for the whole day and changes it the next day', () => {
    const tip = (day: number, hour: number) => ruleRepository.getTipOfTheDay('UK', new Date(2027, 0, day, hour))?.id;
    expect(tip(1, 0)).toBe(tip(1, 23));
    expect(tip(1, 12)).not.toBe(tip(2, 12));
  });
});

describe('test dates', () => {
  const now = new Date(2027, 2, 27, 18, 0);
  const english = (text: string, values?: TranslationValues) => translate('en', text, values);
  const at = (month: number, day: number, hour = 9) => new Date(2027, month, day, hour).toISOString();

  it('counts calendar days, whatever the time of day', () => {
    expect(daysUntil(at(2, 27, 1), now)).toBe(0);
    expect(daysUntil(at(2, 28, 1), now)).toBe(1);
    expect(daysUntil(at(2, 26, 23), now)).toBe(-1);
    // Crosses the March clock change.
    expect(daysUntil(at(3, 3), now)).toBe(7);
  });

  it('accepts today and later, and rejects the past and nonsense', () => {
    expect(isValidTestDate(at(2, 27, 1), now)).toBe(true);
    expect(isValidTestDate(at(2, 26, 23), now)).toBe(false);
    expect(isValidTestDate('soon', now)).toBe(false);
  });

  it('describes the date', () => {
    expect(testDateLabel(at(2, 27), english, now)).toBe('Test today');
    expect(testDateLabel(at(2, 28), english, now)).toBe('Test in 1 day');
    expect(testDateLabel(at(3, 3), english, now)).toBe('Test in 7 days');
    expect(testDateLabel(at(2, 1), english, now)).toBe('Your test date has passed');
  });
});
