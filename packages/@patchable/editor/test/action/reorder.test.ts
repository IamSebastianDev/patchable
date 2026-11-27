import { expect, test } from 'vitest';
import { reorder } from '../../src/action/reorder.js';

test.each([
  ['a', 'c', ['b', 'c', 'a', 'd']],
  ['d', 'b', ['a', 'd', 'b', 'c']],
  ['b', 'b', ['a', 'b', 'c', 'd']],
  ['b', 'x', ['a', 'b', 'c', 'd']],
])('moves %s to where %s is', (item, target, expected) => {
  expect(reorder(['a', 'b', 'c', 'd'], item, target)).toEqual(expected);
});
