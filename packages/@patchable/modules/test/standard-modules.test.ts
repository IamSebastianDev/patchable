import { expect, test } from 'vitest';
import { standardModules } from '../src/standard-modules.js';

test('every built-in module has a quick reference', () => {
  expect(standardModules.filter(({ manual }) => !manual?.trim()).map(({ id }) => id)).toEqual([]);
});
