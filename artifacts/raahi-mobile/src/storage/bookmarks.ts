import { readList, updateList } from './jsonList';

const BOOKMARKS_KEY = 'raahi.bookmarks';

function parseBookmark(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

export async function loadBookmarks(): Promise<string[]> {
  return [...new Set(await readList(BOOKMARKS_KEY, parseBookmark))];
}

export async function setBookmark(questionId: string, bookmarked: boolean): Promise<void> {
  await updateList(BOOKMARKS_KEY, parseBookmark, (existing) => {
    if (existing.includes(questionId) === bookmarked) return existing;
    return bookmarked
      ? [...existing, questionId]
      : existing.filter((id) => id !== questionId);
  });
}
