import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { clocked } from './fixtures/clocked.js';

const params = (deja: number) => ({ length: 4, deja });

test('is new at every step with Deja down', async () => {
  const values = await clocked({
    node: (context) => factories.chance(context, params(0)),
    output: 'a',
  });

  expect(new Set(values).size).toBe(12);
  expect(values.every((value) => value >= 0 && value <= 1)).toBe(true);
});

test('comes round the same with Deja at the middle', async () => {
  const values = await clocked({
    node: (context) => factories.chance(context, params(0.5)),
    output: 'a',
  });

  expect(values.slice(4, 8)).toEqual(values.slice(0, 4));
  expect(new Set(values).size).toBe(4);
});

test('keeps to what the loop holds, in any order, with Deja up', async () => {
  const values = await clocked({
    node: (context) => factories.chance(context, params(1)),
    output: 'a',
    steps: 40,
  });

  expect(new Set(values).size).toBeLessThanOrEqual(4);
  expect(values.slice(4, 24)).not.toEqual(values.slice(0, 20));
});
