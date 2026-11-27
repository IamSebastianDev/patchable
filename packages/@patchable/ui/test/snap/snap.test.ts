import { expect, test } from 'vitest';
import { snap } from '../../src/snap/snap.js';

const lines = [{ moving: [10], targets: [50, 58] }];
const at = (by: number, reach = 6) => snap({ x: lines, y: [], by: { x: by, y: 3 }, reach });

test('pulls a drag onto a line that is close, and says which', () => {
  expect(at(37)).toEqual({ by: { x: 40, y: 3 }, guides: { x: 50, y: undefined } });
});

test('takes the nearest of several lines', () => {
  expect(at(45).guides.x).toBe(58);
});

test.each([
  [20, 6],
  // Holding snapping off.
  [40, -1],
])('leaves a drag of %i alone with a reach of %i', (by, reach) => {
  expect(at(by, reach)).toEqual({ by: { x: by, y: 3 }, guides: { x: undefined, y: undefined } });
});

test('only pairs what belongs together', () => {
  const paired = [
    { moving: [0], targets: [100] },
    { moving: [50], targets: [200] },
  ];

  // 50 is right next to 100, but that is another pair's target.
  expect(snap({ x: paired, y: [], by: { x: 49, y: 0 }, reach: 6 }).guides.x).toBeUndefined();
});
