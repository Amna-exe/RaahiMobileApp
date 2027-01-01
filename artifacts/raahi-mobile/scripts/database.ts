/**
 * Development database tools. They never run inside the app.
 *   seed  builds .data/raahi-demo.db with the shipped questions and a made-up learner
 *   dump  writes any Raahi database as SQL text, then restores it once to check it
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import questions from '../data/questions.json';
import { migrate } from '../src/storage/database/migrations';
import { syncQuestions } from '../src/storage/database/questionSync';
import { wrap } from '../test-support/nodeSqlite';

const DATA = join(__dirname, '..', '.data');
const DEMO = join(DATA, 'raahi-demo.db');
// Fixed dates and answers, so the same seed gives the same database every time.
const demoTime = (day: number) => new Date(Date.UTC(2027, 0, day, 9)).toISOString();

async function seed() {
  mkdirSync(DATA, { recursive: true });
  rmSync(DEMO, { force: true });
  const sqlite = new DatabaseSync(DEMO);
  await migrate(wrap(sqlite));
  await syncQuestions(wrap(sqlite), questions);

  sqlite.exec(`
    INSERT INTO app_meta VALUES ('seed', 'DEMO DATA. Made up for development, not a real learner.');
    INSERT INTO profile (id, display_name, country, test_date, language, onboarded)
      VALUES (1, 'DEMO learner', 'UK', '${demoTime(31)}', 'en', 1);
  `);
  const bank = questions.filter((question) => question.country === 'UK');
  const addAttempt = sqlite.prepare(
    'INSERT INTO attempts (country, type, score, total, finished_at) VALUES (?, ?, ?, ?, ?)',
  );
  const addResponse = sqlite.prepare('INSERT INTO responses VALUES (?, ?, ?, ?, ?, ?)');
  for (let day = 1; day <= 5; day += 1) {
    const asked = Array.from({ length: 10 }, (_, index) => bank[(day * 7 + index) % bank.length]);
    const wrong = 6 - day;
    const finishedAt = demoTime(day);
    const { lastInsertRowid } = addAttempt.run('UK', 'quiz', asked.length - wrong, asked.length, finishedAt);
    asked.forEach((question, position) => {
      const correct = position >= wrong;
      const selected = correct ? question.correct_index : (question.correct_index + 1) % 4;
      addResponse.run(lastInsertRowid, position, question.id, question.topic, selected, Number(correct));
    });
  }
  // A question whose latest answer is wrong is a mistake.
  sqlite.exec(`
    INSERT INTO mistakes
      SELECT r.question_id, r.selected_index, q.correct_index, 'practice', MAX(a.finished_at)
      FROM latest_responses l JOIN responses r USING (question_id)
      JOIN attempts a ON a.id = r.attempt_id JOIN questions q ON q.id = r.question_id
      WHERE l.correct = 0 GROUP BY r.question_id;
    INSERT INTO bookmarks (question_id) VALUES ('${bank[0].id}'), ('${bank[3].id}');
  `);
  sqlite.close();
  console.log(`Seeded ${DEMO}`);
}

function toSql(value: unknown): string {
  if (value === null) return 'NULL';
  return typeof value === 'string' ? `'${value.replaceAll("'", "''")}'` : String(value);
}

function rowCounts(sqlite: DatabaseSync, tables: string[]) {
  return tables.map((table) => `${table}: ${sqlite.prepare(`SELECT COUNT(*) AS n FROM "${table}"`).get()?.n}`).join(', ');
}

function dump(source: string, target: string) {
  const sqlite = new DatabaseSync(source, { readOnly: true });
  const schema = sqlite
    .prepare("SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid")
    .all() as { type: string; name: string; sql: string }[];
  const tables = schema.filter((item) => item.type === 'table').map((item) => item.name);
  const lines = ['-- Raahi database dump', 'PRAGMA foreign_keys = OFF;', 'BEGIN;', ...schema.map((item) => `${item.sql};`)];
  for (const table of tables) {
    for (const row of sqlite.prepare(`SELECT * FROM "${table}"`).all()) {
      lines.push(`INSERT INTO "${table}" VALUES (${Object.values(row).map(toSql).join(', ')});`);
    }
  }
  const version = sqlite.prepare('PRAGMA user_version').get()?.user_version;
  lines.push(`PRAGMA user_version = ${version};`, 'COMMIT;', '');
  const text = lines.join('\n');

  const restored = new DatabaseSync(':memory:');
  restored.exec(text);
  const counts = rowCounts(sqlite, tables);
  const broken = restored.prepare('PRAGMA foreign_key_check').all().length;
  if (rowCounts(restored, tables) !== counts || broken > 0) throw new Error('The dump did not restore correctly.');

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, text);
  console.log(`Wrote ${target}\nRestored to check it. ${counts}`);
}

async function main() {
  const [command, source, target] = process.argv.slice(2);
  // pnpm runs this from the package folder. Paths are relative to where the person typed the command.
  const from = (path: string) => resolve(process.env.INIT_CWD ?? '.', path);
  if (command === 'seed') return seed();
  if (command === 'dump') {
    return dump(source ? from(source) : DEMO, target ? from(target) : join(DATA, 'raahi-demo.sql'));
  }
  throw new Error('Use "seed" or "dump [database] [output.sql]".');
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
