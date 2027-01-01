import AsyncStorage from '@react-native-async-storage/async-storage';
import { questionRepository } from '@/src/data/questionRepository';
import { read } from '@/src/storage/database';
import { loadTopicProgress } from '@/src/storage/topicProgress';
import { files } from '@/test-support/nodeSqlite';
import { resetStorage } from '@/test-support/resetStorage';
import { loadAttempts, saveAttempt, type ExamAttempt } from '@/src/storage/attempts';
import { loadBookmarks, setBookmark } from '@/src/storage/bookmarks';
import { loadMistakes, removeMistake, saveMistakes, type Mistake } from '@/src/storage/mistakes';
import { clearAllData, loadSettings, subscribeSettings, updateSettings } from '@/src/storage/settings';

const attempt: ExamAttempt = {
  country: 'UK',
  score: 1,
  total: 2,
  finishedAt: '2027-01-01T10:00:00.000Z',
  type: 'quiz',
  answers: [{ questionId: 'UK-001', topic: 'Alertness', correct: true }],
};
const mistake = (questionId: string, changes: Partial<Mistake> = {}): Mistake => ({
  country: 'UK',
  questionId,
  selectedIndex: 0,
  correctIndex: 1,
  finishedAt: '2027-01-01T10:00:00.000Z',
  type: 'practice',
  ...changes,
});

beforeEach(async () => {
  await resetStorage();
});

describe('attempts', () => {
  it('stores an attempt once even when it is saved twice', async () => {
    await saveAttempt(attempt);
    await saveAttempt(attempt);
    expect(await loadAttempts()).toEqual([{ ...attempt, answers: undefined }]);
  });

  it('keeps each answer, including the choice made and blanks', async () => {
    await saveAttempt({
      ...attempt,
      answers: [
        { questionId: 'UK-001', topic: 'Road rules', correct: false, selectedIndex: 2 },
        { questionId: 'UK-002', topic: 'Signals', correct: false },
      ],
    });
    const rows = await read((db) => db.getAllAsync('SELECT question_id, selected_index, correct FROM responses', []));
    expect(rows).toEqual([
      { question_id: 'UK-001', selected_index: 2, correct: 0 },
      { question_id: 'UK-002', selected_index: null, correct: 0 },
    ]);
  });

  it('saves nothing when one answer cannot be saved', async () => {
    const answers = [...attempt.answers!, { questionId: 'not-a-question', topic: 'x', correct: true }];
    await expect(saveAttempt({ ...attempt, answers })).rejects.toThrow(/FOREIGN KEY/);
    expect(await loadAttempts()).toEqual([]);
  });

  it.each([{ score: 3 }, { score: -1 }, { total: 0, score: 0 }, { country: 'FR' as 'UK' }])(
    'refuses an impossible attempt %j',
    async (wrong) => {
      await expect(saveAttempt({ ...attempt, ...wrong })).rejects.toThrow(/CHECK/);
    },
  );
});

describe('topic progress', () => {
  const answer = (day: number, questionId: string, correct: boolean) =>
    saveAttempt({
      ...attempt,
      finishedAt: new Date(2027, 0, day).toISOString(),
      answers: [{ questionId, topic: 'Road rules', correct }],
    });
  const roadRules = async () => (await loadTopicProgress('UK')).find((item) => item.topic === 'Road rules');

  it('lists every topic of the country, in bank order, before any answer', async () => {
    const topics = await loadTopicProgress('UK');
    expect(topics.map((item) => item.topic)).toEqual(questionRepository.getTopics('UK'));
    expect(topics.every((item) => item.status === 'Not started')).toBe(true);
    expect(topics.reduce((sum, item) => sum + item.questionCount, 0)).toBe(questionRepository.getQuestionCount('UK'));
  });

  it('uses the latest answer whatever order attempts are saved in', async () => {
    await answer(2, 'UK-001', false);
    await answer(1, 'UK-001', true);
    expect(await roadRules()).toMatchObject({ answered: 1, correct: 0 });
    await answer(3, 'UK-001', true);
    expect(await roadRules()).toMatchObject({ answered: 1, correct: 1 });
  });
});

describe('mistakes', () => {
  it('returns practice and mock mistakes for the chosen country', async () => {
    await saveMistakes([mistake('UK-001'), mistake('UK-002', { type: 'mock' })]);
    await saveMistakes([mistake('ON-001', { country: 'ON' })]);
    expect((await loadMistakes('UK')).map((item) => item.questionId).sort()).toEqual(['UK-001', 'UK-002']);
    expect(await loadMistakes()).toHaveLength(3);
  });

  it('keeps one entry per question, with the newest answer', async () => {
    await saveMistakes([mistake('UK-001')]);
    await saveMistakes([mistake('UK-001', { selectedIndex: 3, finishedAt: '2027-01-02T10:00:00.000Z' })]);
    expect(await loadMistakes()).toEqual([expect.objectContaining({ selectedIndex: 3 })]);
  });

  it('removes only the named question', async () => {
    await saveMistakes([mistake('UK-001'), mistake('UK-002')]);
    await removeMistake('UK-001');
    await removeMistake('never-saved');
    expect((await loadMistakes()).map((item) => item.questionId)).toEqual(['UK-002']);
  });

  it('keeps every mistake when saves overlap', async () => {
    await Promise.all(['UK-001', 'UK-002', 'UK-003', 'UK-004'].map((id) => saveMistakes([mistake(id)])));
    expect(await loadMistakes()).toHaveLength(4);
  });
});

describe('bookmarks', () => {
  it('adds once, removes, and survives overlapping taps', async () => {
    await Promise.all([setBookmark('UK-001', true), setBookmark('UK-001', true), setBookmark('UK-002', true)]);
    expect(await loadBookmarks()).toEqual(['UK-001', 'UK-002']);
    await setBookmark('UK-001', false);
    expect(await loadBookmarks()).toEqual(['UK-002']);
  });

  it('refuses a question that does not exist', async () => {
    await expect(setBookmark('not-a-question', true)).rejects.toThrow(/FOREIGN KEY/);
  });

  it('treats an id as text, never as SQL', async () => {
    await setBookmark('UK-001', true);
    await setBookmark("x'; DELETE FROM bookmarks; --", false);
    expect(await loadBookmarks()).toEqual(['UK-001']);
  });
});

describe('settings', () => {
  it('starts with safe defaults', async () => {
    expect(await loadSettings()).toEqual({ country: null, testDate: null, language: 'en', onboarded: false, displayName: undefined });
  });

  it('changes only the settings it is given', async () => {
    await updateSettings({ country: 'ON', onboarded: true, displayName: '  Sana  ' });
    await Promise.all([updateSettings({ language: 'ur' }), updateSettings({ testDate: '2027-05-01T00:00:00.000Z' })]);
    expect(await loadSettings()).toEqual({
      country: 'ON',
      testDate: '2027-05-01T00:00:00.000Z',
      language: 'ur',
      onboarded: true,
      displayName: 'Sana',
    });
    await updateSettings({ displayName: '', testDate: null });
    expect(await loadSettings()).toMatchObject({ displayName: undefined, testDate: null, country: 'ON' });
  });

  it('tells open screens about changes until they unsubscribe', async () => {
    const listener = jest.fn();
    const unsubscribe = subscribeSettings(listener);
    await updateSettings({ language: 'ur' });
    unsubscribe();
    await updateSettings({ language: 'en' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('deletes everything Raahi stored, including data left by earlier versions', async () => {
    await AsyncStorage.setItem('raahi.attempts', '[1]');
    await saveAttempt(attempt);
    await saveMistakes([mistake('UK-001')]);
    await setBookmark('UK-001', true);
    await updateSettings({ country: 'UK', onboarded: true, displayName: 'Sana' });
    await clearAllData();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(files.size).toBe(0);
    expect(await loadAttempts()).toEqual([]);
    expect(await loadSettings()).toMatchObject({ country: null, onboarded: false });
  });
});
