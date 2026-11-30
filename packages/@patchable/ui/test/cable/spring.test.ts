import { expect, test } from 'vitest';
import { settle, shove, still, type Swing } from '../../src/cable/spring.js';

/** Frames of a sixtieth of a second. */
const after = (swing: Swing, frames: number) =>
  Array.from({ length: frames }).reduce<Swing>((current) => settle(current, 1 / 60), swing);

test('is left behind as its resting place moves', () => {
  const swing = shove(still, { x: 0, y: 0 }, { x: 20, y: -10 });

  expect([swing.x, swing.y]).toEqual([-20, 10]);
});

test('is not flung further than it can reach', () => {
  const swing = shove(still, { x: 0, y: 0 }, { x: 500, y: 0 });

  expect(swing.x).toBe(-60);
});

test('swings past its resting place, then comes to rest', () => {
  const start = shove(still, { x: 0, y: 0 }, { x: 40, y: 0 });

  const swung = after(start, 16);

  expect(swung.x).toBeGreaterThan(0);
  expect(after(start, 240)).toBe(still);
});
