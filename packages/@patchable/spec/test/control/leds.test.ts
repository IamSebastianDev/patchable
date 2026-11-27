import * as v from 'valibot';
import { expect, test } from 'vitest';
import { ControlSchema } from '../../src/control/control-schema.js';

const passes = (extra: object) =>
  v.safeParse(ControlSchema, { id: 'lamp', kind: 'led', ...extra }).success;

test('takes a behaviour, a threshold, a colour and a size, or none of them', () => {
  expect(passes({})).toBe(true);
  expect(passes({ behaviour: 'gate', threshold: 0.2, color: 'teal', size: 20, rounding: 0 })).toBe(
    true,
  );
});

test('refuses a behaviour there is not, and a threshold out of reach', () => {
  expect(passes({ behaviour: 'strobe' })).toBe(false);
  expect(passes({ threshold: 2 })).toBe(false);
  expect(passes({ rounding: 101 })).toBe(false);
});
