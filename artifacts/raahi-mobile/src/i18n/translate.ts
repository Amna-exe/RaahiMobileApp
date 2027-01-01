import type { AppLanguage } from '@/src/storage/settings';
import { urdu } from './urdu';

export type TranslationValues = Record<string, string | number>;

/**
 * Translates interface text. The English text is the key, so text without a
 * translation still reads correctly. Values fill placeholders such as {count}.
 */
export function translate(language: AppLanguage, text: string, values?: TranslationValues): string {
  const template = (language === 'ur' ? urdu[text] : undefined) ?? text;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (placeholder, name) => String(values[name] ?? placeholder));
}
