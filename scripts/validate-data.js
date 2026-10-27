import { readFileSync } from 'node:fs';

const dataUrl = new URL(
  '../artifacts/raahi-mobile/data/questions.json',
  import.meta.url,
);

let questions;
try {
  questions = JSON.parse(readFileSync(dataUrl, 'utf8'));
} catch (error) {
  console.error(`Could not read question data: ${error.message}`);
  process.exit(1);
}

if (!Array.isArray(questions)) {
  console.error('Could not validate question data: the root value must be an array.');
  process.exit(1);
}

const badQuestions = new Map();
const seenIds = new Set();

function addProblem(id, problem) {
  if (!badQuestions.has(id)) badQuestions.set(id, []);
  badQuestions.get(id).push(problem);
}

questions.forEach((question, index) => {
  const id =
    typeof question?.id === 'string' && question.id.trim()
      ? question.id
      : `(missing id at index ${index})`;

  if (seenIds.has(id)) addProblem(id, 'duplicate id');
  seenIds.add(id);

  const englishOptions = question?.options_en;
  const urduOptions = question?.options_ur;
  if (
    !Array.isArray(englishOptions) ||
    !Array.isArray(urduOptions) ||
    englishOptions.length !== 4 ||
    urduOptions.length !== 4 ||
    englishOptions.some((text) => typeof text !== 'string' || !text.trim()) ||
    urduOptions.some((text) => typeof text !== 'string' || !text.trim())
  ) {
    addProblem(id, 'must have four non-empty English and Urdu options');
  }

  if (
    !Number.isInteger(question?.correct_index) ||
    question.correct_index < 0 ||
    question.correct_index > 3
  ) {
    addProblem(id, 'correct_index must select one of the four options');
  }

  if (
    typeof question?.explanation_en !== 'string' ||
    !question.explanation_en.trim() ||
    typeof question?.explanation_ur !== 'string' ||
    !question.explanation_ur.trim()
  ) {
    addProblem(id, 'English and Urdu explanations must be non-empty');
  }

  if (question?.country !== 'UK' && question?.country !== 'ON') {
    addProblem(id, 'country must be UK or ON');
  }

  if (typeof question?.topic !== 'string' || !question.topic.trim()) {
    addProblem(id, 'topic must be present');
  }

  if (typeof question?.source !== 'string' || !question.source.trim()) {
    addProblem(id, 'source must be present');
  }
});

if (badQuestions.size > 0) {
  console.error(`Validation failed for ${badQuestions.size} question id(s):`);
  for (const [id, problems] of badQuestions) {
    console.error(`- ${id}: ${problems.join('; ')}`);
  }
  process.exit(1);
}

console.log(`Validated ${questions.length} questions.`);
