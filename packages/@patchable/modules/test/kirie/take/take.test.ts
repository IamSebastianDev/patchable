import { expect, test } from 'vitest';
import { LENGTH, renderTake } from '../../fixtures/render-take.js';

const steady = (value: number) => new Float32Array(LENGTH).fill(value);

test.each([
  { by: 'nothing', level: 0, cv: 0, heard: 0 },
  { by: 'its Level knob', level: 0.5, cv: 0, heard: 0.5 },
  { by: 'CV', level: 0, cv: 0.5, heard: 0.5 },
  { by: 'both, no further than fully', level: 1, cv: 1, heard: 1 },
  { by: 'CV below zero', level: 0, cv: -1, heard: 0 },
])('is opened by $by', async ({ level, cv, heard }) => {
  const out = await renderTake({
    inputs: { in1: steady(0.8), cv1: steady(cv) },
    values: { level1: level },
  });

  expect(out[LENGTH - 1]).toBeCloseTo(0.8 * heard, 2);
});

test('keeps its two channels apart', async () => {
  const inputs = { in1: steady(0.8), in2: steady(0.4) };
  const out = await renderTake({ inputs, values: { level2: 1 }, output: 'out2' });

  expect(out[LENGTH - 1]).toBeCloseTo(0.4, 2);
});
