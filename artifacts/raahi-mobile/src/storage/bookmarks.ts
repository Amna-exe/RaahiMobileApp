import { read, write } from './database';

/** Bookmarked question ids, oldest first. */
export async function loadBookmarks(): Promise<string[]> {
  const rows = await read((db) =>
    db.getAllAsync<{ question_id: string }>('SELECT question_id FROM bookmarks ORDER BY id', []),
  );
  return rows.map((row) => row.question_id);
}

export async function setBookmark(questionId: string, bookmarked: boolean): Promise<void> {
  await write((db) =>
    db.runAsync(
      bookmarked
        ? 'INSERT INTO bookmarks (question_id) VALUES (?) ON CONFLICT (question_id) DO NOTHING'
        : 'DELETE FROM bookmarks WHERE question_id = ?',
      [questionId],
    ),
  );
}
