import { readModule } from '@patchable/editor';
import { expect, test } from 'vitest';
import { guideModules } from '../../src/guides/guide-modules';

test('the finished filter of the first module guide opens without problems', () => {
  const { spec, issues } = readModule(guideModules[0]!.text);

  expect([spec?.name, issues]).toEqual(['First Filter', []]);
});
