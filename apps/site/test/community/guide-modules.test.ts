import { readFileSync } from 'node:fs';
import { readModule } from '@patchable/editor';
import { expect, test } from 'vitest';

test('the finished filter of the first module guide opens without problems', () => {
  const file = new URL('../../public/guides/first-filter.json', import.meta.url);
  const { spec, issues } = readModule(readFileSync(file, 'utf8'));

  expect([spec?.name, issues]).toEqual(['First Filter', []]);
});
