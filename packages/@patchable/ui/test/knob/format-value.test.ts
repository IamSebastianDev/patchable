import { grain } from '@grainular/grains';
import { expect, test } from 'vitest';
import { createTurning } from '../../src/knob/create-turning.js';
import { formatValue } from '../../src/shared/format-value.js';

test.each([
  [undefined, 0.4, '0.4'],
  ['whole', 3.57, '4'],
  ['percent', 0.4, '40%'],
  ['hz', 440, '440 Hz'],
  ['hz', 2000, '2 kHz'],
  ['time', 0.02, '20 ms'],
  ['time', 1.5, '1.5 s'],
  ['note', 12, 'C2'],
] as const)('prints %s of %d as %s', (format, value, text) => {
  expect(formatValue(value, format)).toBe(text);
});

test('turns in whole steps, small moves adding up', () => {
  const value = grain(1);
  const turning = createTurning({ value, range: grain({ min: 1, max: 8, whole: true }) });

  Array.from({ length: 10 }, () => turning.moveBy(0.02));
  expect(value()).toBe(2);

  turning.step(0.02);
  expect(value()).toBe(3);
});
