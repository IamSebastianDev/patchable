import { expect, test } from 'vitest';
import { isSamePlug } from '../../src/patch/is-same-plug.js';

const left = { module: 'out', jack: 'l' };

test.each([
  [{ module: 'out', jack: 'l' }, true],
  [{ module: 'out', jack: 'r' }, false],
  [{ module: 'vco', jack: 'l' }, false],
])('compares %j by module and jack', (other, same) => {
  expect(isSamePlug(left, other)).toBe(same);
});
