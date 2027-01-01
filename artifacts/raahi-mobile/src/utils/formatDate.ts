import type { AppLanguage } from '@/src/storage/settings';

export function formatDate(value: string, language: AppLanguage): string {
  return new Date(value).toLocaleDateString(language === 'ur' ? 'ur-PK' : undefined);
}
