import { expect, test } from 'vitest';
import { LENGTH, renderEnso } from '../../fixtures/render-enso.js';

const tone = Float32Array.from({ length: LENGTH }, (_, frame) =>
  Math.sin((2 * Math.PI * 440 * frame) / 48000),
);
const pulse = Float32Array.from({ length: LENGTH }, (_, frame) =>
  frame >= 2400 && frame < 2500 ? 1 : 0,
);
const high = new Float32Array(LENGTH).fill(1);

const peak = (samples: Float32Array, from = 0, to = samples.length) =>
  samples.subarray(from, to).reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

test('lets nothing through while closed', async () => {
  expect(peak(await renderEnso({ inputs: { in: tone } }))).toBeLessThan(1e-4);
});

test.each([
  { by: 'the Open knob', options: { values: { open: 1 } } },
  { by: 'CV', options: { inputs: { cv: high } } },
])('is held open by $by', async ({ options }) => {
  const heard = await renderEnso({ ...options, inputs: { in: tone, ...options.inputs } });

  expect(peak(heard, LENGTH / 2)).toBeGreaterThan(0.3);
});

test('opens on a strike and closes again', async () => {
  const heard = await renderEnso({ inputs: { in: tone, strike: pulse } });

  expect(peak(heard, 0, 2400)).toBeLessThan(1e-4);
  expect(peak(heard, 2400, 4800)).toBeGreaterThan(0.3);
  expect(peak(heard, LENGTH - 2400)).toBeLessThan(0.01);
});
