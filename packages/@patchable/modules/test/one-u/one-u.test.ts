import { isUtility } from '@patchable/spec';
import { expect, test } from 'vitest';
import { oneUAtt } from '../../src/one-u/att/one-u-att.js';
import { oneUMult } from '../../src/one-u/mult/one-u-mult.js';
import { oneUOut } from '../../src/one-u/out/one-u-out.js';
import { oneURnd } from '../../src/one-u/rnd/one-u-rnd.js';
import { oneUSlew } from '../../src/one-u/slew/one-u-slew.js';
import { sequencer8x } from '../../src/one-u/sequencer-8x/sequencer-8x.js';

test('are all 1U, from one maker', () => {
  const line = [oneUMult, oneUAtt, oneURnd, oneUSlew, oneUOut, sequencer8x];

  expect(line.every(isUtility)).toBe(true);
  expect(new Set(line.map(({ creator }) => creator))).toEqual(new Set(['1U']));
});
