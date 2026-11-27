import { expect, test } from 'vitest';
import { locateJacks } from '../../src/jack/locate-jacks.js';
import { createModules } from '../fixtures/modules.js';

const locate = locateJacks(createModules());

test.each([
  [
    { module: 'vco', jack: 'out' },
    { dir: 'out', x: 45, y: 348 },
  ],
  // The second module starts where the first one ends.
  [
    { module: 'out', jack: 'l' },
    { dir: 'in', x: 112.5, y: 348 },
  ],
])('knows which way %j points, and where it is', (plug, found) => {
  expect(locate(plug)).toEqual(found);
});
