import { expect, test } from 'vitest';
import { builtInSource, standardModules } from '../src/index.js';

test('gives every built-in a unique creator-qualified identity', () => {
  const ids = standardModules.map(({ id, creator, name }) => {
    expect(id).toBe(`${creator}:${name}`);
    return id;
  });
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(standardModules.map(builtInSource)).size).toBe(ids.length);
});
