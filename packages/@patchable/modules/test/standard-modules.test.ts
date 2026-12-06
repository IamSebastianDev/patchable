import { expect, test } from 'vitest';
import { moduleCategories } from '@patchable/spec';
import { standardModules } from '../src/standard-modules.js';

test('every built-in module has a quick reference', () => {
  expect(standardModules.filter(({ manual }) => !manual?.trim()).map(({ id }) => id)).toEqual([]);
});

test('every built-in module is filed under a category from the shared list', () => {
  const stray = standardModules.filter(
    ({ category }) => !category || !moduleCategories.some((known) => known === category),
  );

  expect(stray.map(({ id }) => id)).toEqual([]);
});
