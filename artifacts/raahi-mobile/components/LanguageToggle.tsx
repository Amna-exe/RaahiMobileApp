import { SegmentedControl } from '@/src/components/ui/SegmentedControl';
import type { AppLanguage } from '@/src/storage/settings';

export type Language = AppLanguage;

export function LanguageToggle({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <SegmentedControl
      options={['en', 'ur'] as const}
      value={language}
      onChange={onChange}
      labels={{ en: 'EN', ur: 'اردو' }}
      accessibilityLabels={{ en: 'English', ur: 'اردو' }}
    />
  );
}
