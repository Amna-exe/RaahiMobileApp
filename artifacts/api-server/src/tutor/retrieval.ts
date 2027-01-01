import passageData from "./passages.json";

export type Country = "UK" | "ON";

export interface Passage {
  id: string;
  country: string;
  title: string;
  url: string;
  checkedOn: string;
  text: string;
  keywords: string[];
  keywordsUr: string[];
}

export const passages: readonly Passage[] = passageData;
const MAX_PASSAGES = 4;

function tokens(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[\p{L}\p{M}\p{N}/-]+/gu) ?? []);
}

/** Approved passages for one country that share keywords with the text, best first. */
export function findPassages(country: Country, text: string): Passage[] {
  const words = tokens(text);
  return passages
    .filter((passage) => passage.country === country)
    .map((passage) => ({
      passage,
      score: [...passage.keywords, ...passage.keywordsUr].filter((word) => words.has(word)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_PASSAGES)
    .map(({ passage }) => passage);
}
