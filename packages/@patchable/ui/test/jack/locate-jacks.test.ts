import { grain } from '@grainular/grains';
import { expect, test } from 'vitest';
import { locateJacks } from '../../src/jack/locate-jacks.js';
import { createModules } from '../fixtures/modules.js';

const locate = locateJacks(createModules(), { hp: 84, rows: 2 });

test.each([
  [
    { module: 'vco', jack: 'out' },
    { dir: 'out', x: 45, y: 336 },
  ],
  // The second module starts where the first one ends.
  [
    { module: 'out', jack: 'l' },
    { dir: 'in', x: 112.5, y: 336 },
  ],
])('knows which way %j points, and where it is', (plug, found) => {
  expect(locate(plug)).toEqual(found);
});

test('finds a jack below a utility row, which is lower than a full one', () => {
  const below = createModules().map((module) =>
    Object.assign(module, { at: grain({ row: 1, x: 0 }) }),
  );
  const found = locateJacks(below, { hp: 84, rows: 2, utility: [0] });

  // The utility row is 117 high, and the gap to the next 4.
  expect(found({ module: 'vco', jack: 'out' }).y).toBe(121 + 336);
});
