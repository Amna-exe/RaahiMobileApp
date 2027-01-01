import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { questionRepository } from '@/src/data/questionRepository';
import { updateSettings } from '@/src/storage/settings';
import { resetStorage } from '@/test-support/resetStorage';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.setTimeout(30000);

const [question] = questionRepository.getQuestionsByIds(['UK-B1-03']);
const answer = {
  status: 'answered',
  rule: 'Double the two-second gap on wet roads.',
  explanation: 'Water makes tyres grip less.',
  sources: [{ title: 'UK Highway Code, Rule 126', url: 'https://www.gov.uk/x', checkedOn: '2027-01-01' }],
};
const fetchMock = jest.fn();
const reply = (status: number, body: unknown) =>
  fetchMock.mockResolvedValueOnce({ status, ok: status === 200, json: async () => body });
const sent = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body);

beforeEach(async () => {
  await resetStorage();
  await updateSettings({ country: 'UK', onboarded: true });
  process.env.EXPO_PUBLIC_API_URL = 'https://tutor.example';
  fetchMock.mockReset();
  global.fetch = fetchMock;
});
afterEach(async () => {
  await cleanup();
  delete process.env.EXPO_PUBLIC_API_URL;
});

const open = (url: string) => renderRouter('./app', { initialUrl: url });
async function ask(text: string) {
  await fireEvent.changeText(await screen.findByLabelText('Your question'), text);
  await fireEvent.press(screen.getByText('Ask'));
}

it('opens from an answered question and shows the rule, its source and the explanation apart', async () => {
  reply(200, answer);
  await open(`/quiz?country=UK&mode=question&questionIds=${question.id}`);
  await fireEvent.press(await screen.findByTestId('answer-option-1'));
  await fireEvent.press(await screen.findByText('Ask the tutor'));
  await fireEvent.press(await screen.findByText('Explain the right answer'));
  await screen.findByText(answer.rule);
  expect(screen.getByText('What the source says')).toBeTruthy();
  expect(screen.getByText('Source: UK Highway Code, Rule 126')).toBeTruthy();
  expect(screen.getByText('General explanation, not a rule')).toBeTruthy();
  expect(fetchMock.mock.calls[0][0]).toBe('https://tutor.example/api/tutor');
  expect(sent()).toEqual({
    country: 'UK', language: 'en', message: 'Explain the right answer', questionId: question.id, selectedIndex: 0, history: [],
  });
});

it('sends earlier answers with a follow-up', async () => {
  reply(200, answer);
  reply(200, { status: 'no_source', rule: '', explanation: '', sources: [] });
  await open('/tutor');
  await ask('What gap in rain?');
  await screen.findByText(answer.rule);
  await ask('And in Lahore?');
  await screen.findByText(/I will not guess/);
  expect(sent(1).history).toEqual([
    { role: 'learner', text: 'What gap in rain?' },
    { role: 'tutor', text: `${answer.rule} ${answer.explanation}` },
  ]);
});

it.each([
  ['there is no connection', () => fetchMock.mockRejectedValueOnce(new TypeError('Network request failed')), /needs an internet connection/],
  ['the limit is reached', () => reply(429, {}), /asked a lot of questions/],
  ['the service is down', () => reply(503, {}), /could not answer this/],
  ['the reply is damaged', () => reply(200, { status: 'answered', rule: 'x' }), /could not answer this/],
  ['the reply has no source', () => reply(200, { ...answer, sources: [] }), /could not answer this/],
])('falls back to the written explanation when %s', async (_name, arrange, message) => {
  arrange();
  await open(`/tutor?questionId=${question.id}&selected=0`);
  await ask('Why?');
  await screen.findByText(message);
  expect(screen.getByText('Written explanation, not verified')).toBeTruthy();
  expect(screen.getByText(question.explanation_en)).toBeTruthy();
});

it('is hidden in a build without a server address', async () => {
  delete process.env.EXPO_PUBLIC_API_URL;
  await open(`/quiz?country=UK&mode=question&questionIds=${question.id}`);
  await fireEvent.press(await screen.findByTestId('answer-option-1'));
  await screen.findByText('Finish');
  expect(screen.queryByText('Ask the tutor')).toBeNull();
  await waitFor(() => expect(fetchMock).not.toHaveBeenCalled());
});
