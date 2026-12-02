import { needsPower } from '@patchable/spec';
import { expect, test } from 'vitest';
import { grundtonBlanks } from '../../../src/grundton/blanks/grundton-blanks.js';

test('comes in four widths', () => {
  expect(grundtonBlanks.map(({ hp }) => hp)).toEqual([4, 6, 8]);
});

test.each(grundtonBlanks)('takes no power, being $name', (spec) => {
  expect(needsPower(spec)).toBe(false);
});
