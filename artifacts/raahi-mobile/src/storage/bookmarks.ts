import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_KEY = 'raahi.bookmarks';

export async function loadBookmarks(): Promise<string[]> {
  const stored = await AsyncStorage.getItem(BOOKMARKS_KEY);
  if (stored === null) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every((value) => typeof value === 'string')) {
    throw new Error('Saved bookmarks have an invalid format.');
  }

  return parsed;
}

export async function saveBookmarks(bookmarks: string[]): Promise<void> {
  await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...new Set(bookmarks)]));
}
