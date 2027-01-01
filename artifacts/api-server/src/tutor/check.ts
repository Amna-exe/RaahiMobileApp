import type { ModelAnswer } from "./model";
import type { Passage } from "./retrieval";

const NUMBER_WORDS: Record<string, string> = {
  one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
};

/** Numbers in the text, with Urdu digits and small English number words as plain digits. */
function numbers(text: string, withWords: boolean): Set<string> {
  const plain = text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replaceAll("٫", ".");
  const found = new Set(plain.match(/\d+(?:\.\d+)?/g) ?? []);
  if (withWords) {
    for (const word of plain.toLowerCase().match(/[a-z]+/g) ?? []) {
      if (NUMBER_WORDS[word]) found.add(NUMBER_WORDS[word]);
    }
  }
  return found;
}

/**
 * Reasons an answer must not be shown, or none. This cannot prove an answer
 * right. It stops the failures that matter most: made-up sources, made-up
 * numbers, the wrong language, and disagreeing with the question bank.
 */
export function findProblems(
  answer: ModelAnswer,
  context: { passages: readonly Passage[]; language: "en" | "ur"; otherText: string; correctIndex?: number },
): string[] {
  const problems: string[] = [];
  const cited = context.passages.filter((passage) => answer.source_ids.includes(passage.id));
  if (!answer.rule.trim()) problems.push("empty rule");
  if (answer.rule.length > 1200 || answer.explanation.length > 1200) problems.push("too long");
  if (cited.length === 0) problems.push("no source");
  if (answer.source_ids.some((id) => !context.passages.some((passage) => passage.id === id))) {
    problems.push("unknown source");
  }

  const inSources = numbers(cited.map(({ title, text }) => `${title} ${text}`).join(" "), true);
  const inContext = new Set([...inSources, ...numbers(context.otherText, true)]);
  if ([...numbers(answer.rule, false)].some((value) => !inSources.has(value))) problems.push("number not in source");
  if ([...numbers(answer.explanation, false)].some((value) => !inContext.has(value))) {
    problems.push("number not in context");
  }

  if (/https?:|www\./i.test(answer.rule + answer.explanation)) problems.push("link in text");
  if (/[\u0600-\u06ff]/.test(answer.rule) !== (context.language === "ur")) problems.push("wrong language");
  if (
    context.correctIndex !== undefined &&
    answer.correct_option !== null &&
    answer.correct_option !== context.correctIndex
  ) {
    problems.push("disagrees with question bank");
  }
  return problems;
}
