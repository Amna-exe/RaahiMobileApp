import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import colors from '@/constants/colors';
import { questionRepository } from '@/src/data/questionRepository';
import { ruleRepository } from '@/src/data/ruleRepository';
import { translate } from '@/src/i18n/translate';
import { urdu } from '@/src/i18n/urdu';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('colours', () => {
  it('defines the same tokens for light and dark', () => {
    expect(Object.keys(colors.dark).sort()).toEqual(Object.keys(colors.light).sort());
  });

  type Token = keyof typeof colors.light;
  const pairs: [Token, Token][] = [
    ...(['background', 'surface', 'card', 'surfaceLow', 'primaryTint', 'errorBackground', 'warningBackground', 'successBackground'] as const).map(
      (surface): [Token, Token] => ['foreground', surface],
    ),
    ...(['background', 'surface', 'card', 'surfaceLow'] as const).map((surface): [Token, Token] => ['mutedForeground', surface]),
    ...(['background', 'surface', 'card', 'primaryTint'] as const).map((surface): [Token, Token] => ['primary', surface]),
    ['primaryContainer', 'primaryFixed'],
    ['primaryForeground', 'primary'],
    ['primaryForeground', 'primaryContainer'],
    ['primaryForeground', 'success'],
    ['primaryForeground', 'error'],
    ['destructiveForeground', 'destructive'],
    ['error', 'background'],
    ['error', 'card'],
    ['error', 'errorBackground'],
    ['success', 'card'],
    ['success', 'successBackground'],
    ['warning', 'warningBackground'],
    ['onSurfaceVariant', 'surfaceContainer'],
    ['onSurfaceVariant', 'secondaryFixed'],
  ];

  // 4.5:1 is the WCAG AA minimum for normal text.
  it.each(['light', 'dark'] as const)('keeps text readable in %s mode', (scheme) => {
    const weak = pairs
      .map(([text, surface]) => [text, surface, contrast(colors[scheme][text], colors[scheme][surface])] as const)
      .filter(([, , ratio]) => ratio < 4.5);
    expect(weak).toEqual([]);
  });
});

describe('Urdu interface', () => {
  function sources(folder: string): string[] {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) return sources(path);
      return entry.name.endsWith('.tsx') ? [readFileSync(path, 'utf8')] : [];
    });
  }

  it('translates every text passed to t()', () => {
    const code = [...sources('app'), ...sources('src'), readFileSync('components/SidePanel.tsx', 'utf8')].join('\n');
    const used = [...code.matchAll(/(?<![\w.])t\(\s*'([^']+)'/g)].map((match) => match[1]);
    expect(used.length).toBeGreaterThan(40);
    expect(used.filter((text) => !(text in urdu))).toEqual([]);
  });

  it('translates every topic', () => {
    const topics = (['UK', 'ON'] as const).flatMap((country) => [
      ...questionRepository.getTopics(country),
      ...ruleRepository.getRules(country).map((rule) => rule.topic),
    ]);
    expect(topics.filter((topic) => !(topic in urdu))).toEqual([]);
  });

  it('keeps every placeholder', () => {
    const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const [english, translated] of Object.entries(urdu)) {
      expect([english, names(translated)]).toEqual([english, names(english)]);
      expect(translated).toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('fills placeholders and falls back to English', () => {
    expect(translate('ur', '{count} questions', { count: 4 })).toBe('4 سوالات');
    expect(translate('en', '{count} questions', { count: 4 })).toBe('4 questions');
    expect(translate('ur', 'Not in the list')).toBe('Not in the list');
    expect(translate('en', '{count} of {total}', { count: 0 })).toBe('0 of {total}');
  });
});
