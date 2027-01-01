import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import questions from '@/data/questions.json';

const script = join(__dirname, '../../../../scripts/validate-data.js');
const folder = mkdtempSync(join(tmpdir(), 'raahi-'));
afterAll(() => rmSync(folder, { recursive: true }));

function validate(data: unknown, ...flags: string[]) {
  const file = join(folder, 'questions.json');
  writeFileSync(file, JSON.stringify(data));
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...flags, file], { encoding: 'utf8' });
  return { status, output: stdout + stderr };
}
const good = questions.find((question) => question.source_url)!;
const other = { ...good, id: 'UK-X', text_en: 'Something else entirely?', text_ur: 'کچھ اور؟' };

describe('validate:data', () => {
  it('accepts the shipped questions', () => {
    expect(validate(questions).status).toBe(0);
  });

  it.each([
    ['a repeated id', [good, { ...other, id: good.id }], 'duplicate id'],
    ['a repeated question', [good, { ...other, text_en: good.text_en }], 'duplicate English'],
    ['a missing translation', [{ ...good, text_ur: '' }], 'English and Urdu question text'],
    ['English in the Urdu field', [{ ...good, text_ur: 'Not Urdu' }], 'must be written in Urdu'],
    ['three options', [{ ...good, options_en: good.options_en.slice(1) }], 'four non-empty'],
    ['two equal options', [{ ...good, options_en: ['A', 'A', 'B', 'C'] }], 'must all be different'],
    ['an answer outside the options', [{ ...good, correct_index: 4 }], 'correct_index'],
    ['a verified sample', [{ ...good, source: 'Sample, not verified', review_status: 'verified' }], 'needs a source link'],
  ])('rejects %s', (_name, data, message) => {
    const result = validate(data);
    expect(result.status).toBe(1);
    expect(result.output).toContain(message);
  });

  it('points out questions that look the same', () => {
    expect(validate([good, { ...other, text_en: `${good.text_en} Please.` }]).output).toContain('may be the same question');
  });

  it('blocks a release while questions are unverified', () => {
    expect(validate([good], '--release').output).toContain('cannot be released');
  });
});
