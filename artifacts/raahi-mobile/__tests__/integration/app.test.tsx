import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Alert } from 'react-native';
import { questionRepository, type QuizQuestion } from '@/src/data/questionRepository';
import { failNext } from '@/test-support/nodeSqlite';
import { resetStorage } from '@/test-support/resetStorage';
import { closeDatabase, read } from '@/src/storage/database';
import { loadAttempts } from '@/src/storage/attempts';
import { loadBookmarks, setBookmark } from '@/src/storage/bookmarks';
import { loadMistakes, saveMistakes } from '@/src/storage/mistakes';
import { loadSettings, updateSettings } from '@/src/storage/settings';
import { PLANS } from '@/src/plans/plans';

// Renders the real app, with every screen and the real storage code. Only the
// device storage itself and font loading are replaced.
jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.setTimeout(30000);

let uk: QuizQuestion[];
beforeAll(async () => {
  uk = await questionRepository.getQuestions('UK');
});
beforeEach(async () => {
  await resetStorage();
});
afterEach(async () => {
  await cleanup();
  jest.restoreAllMocks();
});

const openApp = (initialUrl = '/') => renderRouter('./app', { initialUrl });
const onboard = () => updateSettings({ country: 'UK', onboarded: true });
const press = (target: Parameters<typeof fireEvent.press>[0]) => fireEvent.press(target);

/** Lets pending storage work finish. The router's test helper uses fake timers, so this waits on promises. */
const settle = () =>
  act(async () => {
    for (let turn = 0; turn < 50; turn += 1) await Promise.resolve();
  });

function shownQuestion(): QuizQuestion {
  const found = uk.find((question) => screen.queryByText(question.text_en));
  if (!found) throw new Error('No question is on screen.');
  return found;
}

/** Answers every question in the open quiz. */
async function completeQuiz(total: number, isCorrect: (index: number) => boolean) {
  const questions: QuizQuestion[] = [];
  for (let index = 0; index < total; index += 1) {
    await screen.findByText(`Question ${index + 1} / ${total}`);
    await act(async () => jest.advanceTimersByTime(500));
    const question = shownQuestion();
    questions.push(question);
    const answer = isCorrect(index) ? question.correct_index : (question.correct_index + 1) % 4;
    await press(screen.getByTestId(`answer-option-${answer + 1}`));
    await press(await screen.findByText(index === total - 1 ? 'Finish' : 'Next'));
  }
  await screen.findByText('Quiz complete');
  return questions;
}

describe('first run', () => {
  it('requires a country, then opens Home', async () => {
    await openApp();
    await screen.findByText('Choose your language');
    expect(screen.queryByText('Skip')).toBeNull();
    await press(screen.getByText('Next'));
    await press(screen.getByText('Next'));
    expect(screen.getByText('Where are you taking your test?')).toBeTruthy();

    await press(screen.getByText('Ontario, Canada'));
    await press(screen.getByText('Skip'));
    await screen.findByText('Welcome back');
    expect(await loadSettings()).toMatchObject({ country: 'ON', onboarded: true, testDate: null });
  });

  it('asks again when an earlier version saved no country, and keeps the name', async () => {
    await updateSettings({ onboarded: true, displayName: 'Sana' });
    await openApp();
    await press(await screen.findByText('Next'));
    await press(screen.getByText('United Kingdom'));
    await press(screen.getByText('Skip'));
    await screen.findByText('Welcome back, Sana');
  });

  it('continues in Urdu as soon as it is chosen', async () => {
    await openApp();
    await press(await screen.findByText('اردو'));
    await press(await screen.findByText('اگلا'));
    await press(screen.getByText('برطانیہ'));
    await press(screen.getByText('چھوڑ دیں'));
    await screen.findByText('خوش آمدید');
    expect(await loadSettings()).toMatchObject({ country: 'UK', language: 'ur', onboarded: true });
  });

  it('opens a linked screen instead of Home', async () => {
    await onboard();
    await openApp('/help');
    await screen.findByText('Where is my progress stored?');
    await press(screen.getByLabelText('Go back'));
    await screen.findByText('Welcome back');
  });
});

describe('language', () => {
  beforeEach(onboard);

  it('switches the whole interface and back without a restart', async () => {
    await openApp();
    await screen.findByText('Full mock test');
    await press(screen.getByLabelText('اردو'));
    await screen.findByText('مکمل فرضی ٹیسٹ');
    expect(screen.queryByText('Full mock test')).toBeNull();
    await press(screen.getByLabelText('English'));
    await screen.findByText('Full mock test');
  });

  it('finds a topic by its Urdu or English name', async () => {
    await updateSettings({ language: 'ur' });
    await openApp('/learn');
    const search = await screen.findByLabelText('موضوعات تلاش کریں');
    for (const query of ['گول چکر', 'roundabouts']) {
      await fireEvent.changeText(search, query);
      expect(screen.getAllByLabelText(/کا کوئز شروع کریں/)).toHaveLength(1);
      expect(screen.getByText('گول چکر')).toBeTruthy();
    }
  });
});

describe('practice', () => {
  beforeEach(onboard);

  it('completes a quick quiz from Home, saves it once and records the wrong answer', async () => {
    await openApp();
    await press(await screen.findByText('Quick quiz'));
    const questions = await completeQuiz(10, (index) => index !== 3);
    expect(screen.getByText('9 / 10')).toBeTruthy();

    await press(screen.getByTestId('summary-back-to-start'));
    await screen.findByText('1 question to review');
    const attempts = await loadAttempts();
    expect(attempts).toEqual([expect.objectContaining({ score: 9, total: 10, type: 'quiz' })]);
    const answers = await read((db) => db.getAllAsync('SELECT correct FROM responses', []));
    expect(answers).toHaveLength(10);

    await press(screen.getByText('My mistakes'));
    await screen.findByText('Mistakes (1)');
    expect(screen.getByText(questions[3].text_en)).toBeTruthy();
  });

  it('says that a draft question is not verified, next to its source', async () => {
    await openApp('/quiz?country=UK&mode=quick');
    await screen.findByText('Question 1 / 10');
    expect(screen.getAllByText(/^Source: .* · Not verified yet$/).length).toBeGreaterThan(0);
  });

  it('ignores a second tap on another answer', async () => {
    await openApp(`/quiz?country=UK&mode=question&questionIds=${uk[0].id}`);
    await screen.findByText('Question 1 / 1');
    const right = screen.getByTestId(`answer-option-${uk[0].correct_index + 1}`);
    const wrong = screen.getByTestId(`answer-option-${((uk[0].correct_index + 1) % 4) + 1}`);
    await press(wrong);
    await press(right);
    await press(await screen.findByText('Finish'));
    await screen.findByText('0 / 1');
    expect(await loadAttempts()).toHaveLength(1);
  });

  it('does not answer the next question when Next is tapped twice', async () => {
    await openApp('/practice');
    await press(await screen.findByText('Quick quiz'));
    await screen.findByText('Question 1 / 10');
    await press(screen.getByTestId('answer-option-1'));
    await press(await screen.findByText('Next'));
    await press(screen.getByTestId('answer-option-1'));
    expect(screen.getByText('Question 2 / 10')).toBeTruthy();
    expect(screen.queryByText('Next')).toBeNull();
  });

  it('retries the same topic', async () => {
    const topic = uk[0].topic;
    const size = uk.filter((question) => question.topic === topic).length;
    await openApp('/learn');
    await press(await screen.findByLabelText(`Start ${topic} quiz`));
    await completeQuiz(size, () => true);
    await press(screen.getByTestId('summary-try-again'));
    await screen.findByText(`Question 1 / ${size}`);
    expect(shownQuestion().topic).toBe(topic);
  });

  it('shows real topic progress after a topic quiz', async () => {
    const topic = uk[0].topic;
    const size = uk.filter((question) => question.topic === topic).length;
    await openApp('/learn');
    await press(await screen.findByLabelText(`Start ${topic} quiz`));
    await completeQuiz(size, () => true);
    await press(screen.getByTestId('summary-back-to-start'));
    await act(() => router.push('/learn'));
    const card = within(await screen.findByLabelText(`Start ${topic} quiz`));
    await waitFor(() => expect(card.getByText('Mastered')).toBeTruthy());
    expect(card.getByText('100%')).toBeTruthy();
  });

  it('clears a mistake once it is answered correctly', async () => {
    await saveMistakes([{ country: 'UK', questionId: uk[1].id, selectedIndex: 0, correctIndex: 1, finishedAt: new Date().toISOString(), type: 'mock' }]);
    await openApp('/practice');
    await screen.findByText('1 question');
    await press(screen.getByText('Practise my mistakes'));
    await completeQuiz(1, () => true);
    expect(await loadMistakes('UK')).toEqual([]);
  });

  it('asks before leaving a started quiz and saves nothing', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await openApp('/practice');
    await press(await screen.findByText('Quick quiz'));
    await screen.findByText('Question 1 / 10');
    await press(screen.getByTestId('answer-option-1'));
    await press(screen.getByTestId('quiz-exit'));
    expect(alert).toHaveBeenCalledWith('Leave this quiz?', expect.any(String), expect.any(Array), expect.any(Object));
    const leave = alert.mock.calls[0][2]?.find((button) => button.text === 'Leave');
    await act(async () => leave?.onPress?.());
    await screen.findByText('Choose how you want to practise today.');
    expect(await loadAttempts()).toEqual([]);
  });

  it('reports a failed save and lets the learner try again', async () => {
    await openApp(`/quiz?country=UK&mode=question&questionIds=${uk[0].id}`);
    await screen.findByText('Question 1 / 1');
    await press(screen.getByTestId(`answer-option-${uk[0].correct_index + 1}`));
    await screen.findByText('Finish');
    failNext(/INSERT INTO attempts/);
    await press(screen.getByText('Finish'));
    await screen.findByText('Your result could not be saved. Tap Finish to try again.');
    await press(screen.getByText('Finish'));
    await screen.findByText('Quiz complete');
    expect(await loadAttempts()).toHaveLength(1);
  });
});

describe('saved questions', () => {
  beforeEach(onboard);

  it('bookmarks a question, lists its text, opens it and removes it', async () => {
    await openApp(`/quiz?country=UK&mode=question&questionIds=${uk[4].id}`);
    await press(await screen.findByLabelText('Bookmark question'));
    await screen.findByLabelText('Remove bookmark');
    expect(await loadBookmarks()).toEqual([uk[4].id]);

    await act(() => router.replace({ pathname: '/progress', params: { view: 'saved' } }));
    await screen.findByText('Bookmarks (1)');
    await press(screen.getByLabelText(`Open question: ${uk[4].text_en}`));
    await screen.findByText('Question 1 / 1');
    await press(screen.getByTestId('quiz-exit'));
    await press(await screen.findByLabelText(`Remove bookmark: ${uk[4].text_en}`));
    await screen.findByText('Bookmarks (0)');
    expect(await loadBookmarks()).toEqual([]);
  });

  it('shows saved questions in Urdu after switching language', async () => {
    await setBookmark(uk[4].id, true);
    await openApp('/progress?view=saved');
    await screen.findByText(uk[4].text_en);
    await updateSettings({ language: 'ur' });
    await screen.findByText(uk[4].text_ur);
  });
});

describe('mock test', () => {
  beforeEach(onboard);

  it('runs from Home to a saved result, with blanks reviewed but not stored as mistakes', async () => {
    await openApp();
    await press(await screen.findByText('Full mock test'));
    await screen.findByText('57 minutes');
    await press(screen.getByText('Start mock test'));
    await screen.findByText('Question 1 / 50');
    const question = shownQuestion();
    await press(screen.getByTestId(`mock-option-${((question.correct_index + 1) % 4) + 1}`));
    await press(screen.getByTestId('mock-open-review'));
    await screen.findByText('Answered 1 · Unanswered 49 · Flagged 0');
    await press(screen.getByTestId('mock-submit'));
    await screen.findByTestId('mock-review-wrong');

    await settle();
    expect(await loadAttempts()).toHaveLength(1);
    expect((await loadAttempts())[0]).toMatchObject({ type: 'mock', score: 0, total: 50 });
    expect((await loadMistakes('UK')).map((item) => item.questionId)).toEqual([question.id]);

    await press(screen.getByTestId('mock-review-wrong'));
    await screen.findByText('Review missed questions');
    expect((await screen.findAllByText(/Not answered/)).length).toBeGreaterThan(0);
  });
});

describe('profile and data', () => {
  beforeEach(onboard);

  it('keeps a profile change after the app restarts', async () => {
    await openApp('/edit-profile');
    await fireEvent.changeText(await screen.findByLabelText('Display name'), 'Sana');
    await press(screen.getByLabelText('Ontario, Canada'));
    await press(screen.getByText('Save changes'));
    await settle();
    expect(await loadSettings()).toMatchObject({ displayName: 'Sana', country: 'ON' });
    await cleanup();
    await closeDatabase();

    await openApp();
    await screen.findByText('Welcome back, Sana');
    expect(screen.getByText(/Ontario, Canada/)).toBeTruthy();
  });

  it('keeps quiz progress after the app restarts', async () => {
    await openApp('/quiz?country=UK&mode=quick');
    await completeQuiz(10, (index) => index > 0);
    await settle();
    const [attempt] = await loadAttempts();
    expect(attempt).toMatchObject({ score: 9, total: 10 });
    await cleanup();
    await closeDatabase();

    await openApp('/progress?view=saved');
    await screen.findByText('Mistakes (1)');
    expect(await loadAttempts()).toEqual([attempt]);
  });

  it('deletes everything only after confirmation', async () => {
    await setBookmark(uk[0].id, true);
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await openApp('/privacy');
    await press(await screen.findByLabelText('Delete all my data on this device'));
    expect(await loadBookmarks()).toHaveLength(1);
    const button = alert.mock.calls[0][2]?.find((item) => item.text === 'Delete all data');
    await act(async () => button?.onPress?.());
    await screen.findByText('Choose your language');
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(await loadBookmarks()).toEqual([]);
  });

  it('shows a recoverable error when settings cannot be read', async () => {
    await closeDatabase();
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('storage unavailable'));
    await openApp();
    await screen.findByText('Something went wrong');
  });

  it('opens an earlier version’s data without asking the learner to set up again', async () => {
    await resetStorage();
    await AsyncStorage.multiSet([
      ['raahi.onboarded', 'true'],
      ['raahi.country', 'UK'],
      ['raahi.displayName', 'Sana'],
      ['raahi.bookmarks', JSON.stringify([uk[4].id])],
    ]);
    await openApp('/progress?view=saved');
    await screen.findByText('Bookmarks (1)');
    await act(() => router.replace('/'));
    await screen.findByText('Welcome back, Sana');
  });

  it('compares both countries and labels what is not verified', async () => {
    await openApp('/learn?view=rules');
    expect((await screen.findAllByText('General observation, not verified against Pakistani law')).length).toBe(2);
    expect(screen.getAllByText(/Checked against the official page/)).toHaveLength(2);
    expect(screen.getByText('Source: UK Highway Code, Rule 124')).toBeTruthy();
  });
});

describe('plans', () => {
  beforeEach(onboard);

  it('opens from the menu, labels the planned extra and offers nothing to buy', async () => {
    await openApp();
    await press(await screen.findByLabelText('Open profile menu'));
    await press(await screen.findByLabelText('Plans'));
    await screen.findByText('Raahi Extra');
    expect(screen.getAllByText('Available now')).toHaveLength(1);
    expect(screen.getAllByText('Planned, not on sale')).toHaveLength(1);
    for (const feature of PLANS.flatMap((plan) => plan.features)) expect(screen.getByText(feature)).toBeTruthy();
    expect(screen.queryByText(/[£$€]|\bbuy\b|subscribe|upgrade now/i)).toBeNull();
  });
});
