import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// pnpm run import:batch data/raw/<file>.json
const file = process.argv[2];
if (!file) {
  console.error('Name the batch file to import, such as data/raw/questions_batch3_signs_ontario.json.');
  process.exit(1);
}

const mainPath = new URL('../artifacts/raahi-mobile/data/questions.json', import.meta.url);
const batchPath = pathToFileURL(file);

const main = JSON.parse(readFileSync(mainPath, 'utf8'));
const batch = JSON.parse(readFileSync(batchPath, 'utf8'));

function mapQuestion(source) {
  if (!Array.isArray(source.options) || source.options.length !== 4) {
    throw new Error(`${source.id}: expected exactly four options.`);
  }

  return {
    id: source.id,
    country: source.country,
    category: source.topic,
    topic: source.topic,
    text_en: source.question_en,
    text_ur: source.question_ur,
    options_en: source.options.map((option) => option.en),
    options_ur: source.options.map((option) => option.ur),
    correct_index: source.correct_index,
    explanation_en: source.explanation_en,
    explanation_ur: source.explanation_ur,
    source_ref: source.source,
    source: 'Sample, not verified',
    source_url: source.source_url,
    review_status: 'unverified',
  };
}

function comparable(question) {
  return JSON.stringify(question);
}

const existingById = new Map(main.map((question) => [question.id, question]));
const imported = [];

for (const source of batch) {
  const question = mapQuestion(source);
  const existing = existingById.get(question.id);
  if (existing) {
    if (comparable(existing) !== comparable(question)) {
      throw new Error(`${question.id}: existing question differs from imported content.`);
    }
    continue;
  }
  imported.push(question);
  existingById.set(question.id, question);
}

if (imported.length > 0) {
  writeFileSync(mainPath, `${JSON.stringify([...main, ...imported], null, 2)}\n`);
}

console.log(`Imported ${imported.length} questions; skipped ${batch.length - imported.length} identical questions.`);
