import { expect, test } from 'vitest';
import { fade } from '../../src/engine/fade.js';

test('comes up at once, goes down slowly, and ends dark', () => {
  expect(fade(0, 0.8)).toBe(0.8);
  expect(fade(0.8, 0)).toBeCloseTo(0.68);
  expect(fade(0.011, 0)).toBe(0);
  expect(fade(0, 5)).toBe(1);
});
