import type { AppLanguage } from '@/src/storage/settings';
import type { CountryCode } from '@/src/data/questionRepository';

const TIMEOUT_MS = 40_000;
const MAX_TURNS = 6;
const MAX_TURN_LENGTH = 1500;
/** The server refuses longer questions. */
export const MAX_QUESTION_LENGTH = 500;

export interface TutorTurn {
  role: 'learner' | 'tutor';
  text: string;
}

export interface TutorAnswer {
  status: 'answered' | 'no_source';
  rule: string;
  explanation: string;
  sources: { title: string; url: string; checkedOn: string }[];
}

export type TutorFailure = 'offline' | 'busy' | 'unavailable';
export type TutorResult = { ok: true; answer: TutorAnswer } | { ok: false; reason: TutorFailure };

/** The server's address, or null in builds without a tutor. The AI key is never in the app. */
export function tutorUrl(): string | null {
  const url = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
  return url && /^https:\/\/|^http:\/\/localhost(:|$)/.test(url) ? url : null;
}

function parseAnswer(value: unknown): TutorAnswer | null {
  if (typeof value !== 'object' || value === null) return null;
  const { status, rule, explanation, sources } = value as Record<string, unknown>;
  if (status === 'no_source') return { status, rule: '', explanation: '', sources: [] };
  if (status !== 'answered' || typeof rule !== 'string' || !rule || typeof explanation !== 'string') return null;
  const valid =
    Array.isArray(sources) &&
    sources.length > 0 &&
    sources.every(
      (source) =>
        typeof source?.title === 'string' &&
        typeof source.checkedOn === 'string' &&
        typeof source.url === 'string' &&
        source.url.startsWith('https://'),
    );
  return valid ? { status, rule, explanation, sources: sources as TutorAnswer['sources'] } : null;
}

export async function askTutor(request: {
  country: CountryCode;
  language: AppLanguage;
  message: string;
  questionId?: string;
  selectedIndex?: number;
  history: readonly TutorTurn[];
}): Promise<TutorResult> {
  const url = tutorUrl();
  if (!url) return { ok: false, reason: 'unavailable' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${url}/api/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...request,
        history: request.history
          .slice(-MAX_TURNS)
          .map((turn) => ({ ...turn, text: turn.text.slice(0, MAX_TURN_LENGTH) })),
      }),
      signal: controller.signal,
    });
    if (response.status === 429) return { ok: false, reason: 'busy' };
    if (!response.ok) return { ok: false, reason: 'unavailable' };
    const answer = parseAnswer(await response.json().catch(() => null));
    return answer ? { ok: true, answer } : { ok: false, reason: 'unavailable' };
  } catch {
    // fetch fails like this without a connection, and when the time limit is reached.
    return { ok: false, reason: 'offline' };
  } finally {
    clearTimeout(timer);
  }
}
