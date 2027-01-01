import AsyncStorage from '@react-native-async-storage/async-storage';

// Writes to the same key run one after another, so two quick taps cannot
// overwrite each other's change.
const queues = new Map<string, Promise<unknown>>();

function enqueue<T>(key: string, task: () => Promise<T>): Promise<T> {
  const previous = queues.get(key) ?? Promise.resolve();
  const next = previous.then(task, task);
  queues.set(key, next.catch(() => undefined));
  return next;
}

/** Where unreadable data is kept, so a repair never destroys what was stored. */
export function damagedKey(key: string): string {
  return `${key}.damaged`;
}

function parseList<T>(stored: string | null, parseItem: (value: unknown) => T | null) {
  if (stored === null) return { items: [] as T[], damaged: false };
  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return { items: [] as T[], damaged: true };
  }
  if (!Array.isArray(parsed)) return { items: [] as T[], damaged: true };
  const items = parsed.map(parseItem).filter((item): item is T => item !== null);
  return { items, damaged: items.length !== parsed.length };
}

/** Reads a stored list and skips damaged records instead of failing. */
export async function readList<T>(
  key: string,
  parseItem: (value: unknown) => T | null,
): Promise<T[]> {
  return parseList(await AsyncStorage.getItem(key), parseItem).items;
}

/** Changes a stored list. Returning the same array means nothing is written. */
export function updateList<T>(
  key: string,
  parseItem: (value: unknown) => T | null,
  change: (items: T[]) => T[],
): Promise<T[]> {
  return enqueue(key, async () => {
    const stored = await AsyncStorage.getItem(key);
    const { items, damaged } = parseList(stored, parseItem);
    const next = change(items);
    if (next === items) return items;
    if (damaged && stored !== null) await AsyncStorage.setItem(damagedKey(key), stored);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
}
