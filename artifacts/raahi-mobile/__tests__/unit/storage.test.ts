import AsyncStorage from '@react-native-async-storage/async-storage';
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
  await AsyncStorage.clear();
});

describe('attempts', () => {
  it('stores an attempt once even when it is saved twice', async () => {
    await saveAttempt(attempt);
    await saveAttempt(attempt);
    expect(await loadAttempts()).toEqual([attempt]);
  });

  it('reads attempts saved by earlier versions', async () => {
    await AsyncStorage.setItem('raahi.attempts', JSON.stringify([{ country: 'UK', score: 1, total: 2, savedAt: attempt.finishedAt }]));
    expect(await loadAttempts()).toEqual([expect.objectContaining({ type: 'quiz', finishedAt: attempt.finishedAt })]);
  });

  it('skips damaged records and keeps the original text when it next saves', async () => {
    const stored = JSON.stringify([attempt, { country: 'FR' }, null, { ...attempt, score: 9 }]);
    await AsyncStorage.setItem('raahi.attempts', stored);
    expect(await loadAttempts()).toHaveLength(1);
    await saveAttempt({ ...attempt, finishedAt: '2027-01-02T10:00:00.000Z' });
    expect(await loadAttempts()).toHaveLength(2);
    expect(await AsyncStorage.getItem('raahi.attempts.damaged')).toBe(stored);
  });

  it.each(['{not json', '{"a":1}'])('treats unreadable data %s as empty', async (stored) => {
    await AsyncStorage.setItem('raahi.attempts', stored);
    expect(await loadAttempts()).toEqual([]);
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
    await removeMistake('UK', 'UK-001');
    await removeMistake('UK', 'never-saved');
    expect((await loadMistakes()).map((item) => item.questionId)).toEqual(['UK-002']);
  });

  it('keeps every mistake when saves overlap', async () => {
    await Promise.all(['a', 'b', 'c', 'd'].map((id) => saveMistakes([mistake(id)])));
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

  it('ignores stored values that are not ids', async () => {
    await AsyncStorage.setItem('raahi.bookmarks', JSON.stringify(['UK-001', 4, '', 'UK-001']));
    expect(await loadBookmarks()).toEqual(['UK-001']);
  });
});

describe('settings', () => {
  it('starts with safe defaults and rejects damaged values', async () => {
    await AsyncStorage.multiSet([['raahi.country', 'FR'], ['raahi.testDate', 'soon'], ['raahi.language', 'xx']]);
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

  it('deletes everything Raahi stored, including backups of damaged data', async () => {
    await AsyncStorage.setItem('raahi.attempts', '[1]');
    await saveAttempt(attempt);
    await saveMistakes([mistake('UK-001')]);
    await setBookmark('UK-001', true);
    await updateSettings({ country: 'UK', onboarded: true, displayName: 'Sana' });
    await clearAllData();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
  });
});
