import { expect, test } from 'vitest';
import { canConnect } from '../../src/port/can-connect.js';

test.each(['sig', 'param', 'value', 'enum'] as const)('param never drives %s', (target) => {
  expect(canConnect('param', target)).toBe(false);
});

test('a switch drives a number, with its position', () => {
  expect(canConnect('enum', 'value')).toBe(true);
  expect(canConnect('enum', 'param')).toBe(false);
});

test('lets a signal into a value only where the value takes CV', () => {
  expect([canConnect('sig', 'value'), canConnect('sig', 'value', true)]).toEqual([false, true]);
  expect(canConnect('sig', 'enum', true)).toBe(false);
});
