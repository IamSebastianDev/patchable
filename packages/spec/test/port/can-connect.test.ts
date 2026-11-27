import { expect, test } from 'vitest';
import { canConnect } from '../../src/port/can-connect.js';

test.each(['sig', 'param', 'value', 'enum'] as const)('param never drives %s', (target) => {
  expect(canConnect('param', target)).toBe(false);
});
