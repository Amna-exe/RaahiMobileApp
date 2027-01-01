import { useSettings } from '@/hooks/useSettings';
import { translate, type TranslationValues } from '@/src/i18n/translate';

export function useTranslation() {
  const language = useSettings().settings?.language ?? 'en';
  return {
    language,
    /** True when the interface runs right to left. */
    rtl: language === 'ur',
    t: (text: string, values?: TranslationValues) => translate(language, text, values),
  };
}
