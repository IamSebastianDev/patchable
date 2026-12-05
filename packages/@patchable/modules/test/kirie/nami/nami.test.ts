import { expect, test } from 'vitest';
import { LENGTH, renderNami } from '../../fixtures/render-nami.js';

const high = new Float32Array(LENGTH).fill(1);
const pulse = Float32Array.from({ length: LENGTH }, (_, frame) =>
  frame >= 4800 && frame < 4900 ? 1 : 0,
);

/** How many times the wave comes up through zero. */
const turns = (samples: Float32Array) =>
  samples.filter((sample, frame) => frame > 0 && samples[frame - 1]! < 0 && sample >= 0).length;

const range = (samples: Float32Array) => [Math.min(...samples), Math.max(...samples)] as const;

test.each([0, 1 / 3, 2 / 3, 1])(
  'swings around zero on one output and above it on the other, at shape %s',
  async (shape) => {
    const [low, top] = range(await renderNami({ values: { shape } }));
    const [floor, ceiling] = range(await renderNami({ values: { shape }, output: 'uni' }));

    expect(low).toBeCloseTo(-1, 1);
    expect(top).toBeCloseTo(1, 1);
    expect(floor).toBeCloseTo(0, 1);
    expect(ceiling).toBeCloseTo(1, 1);
  },
);

test('goes faster with Rate CV, as far as its amount allows', async () => {
  const still = turns(await renderNami({ inputs: { cv: high }, values: { amount: 0 } }));
  const moved = turns(await renderNami({ inputs: { cv: high } }));

  expect(moved).toBeGreaterThan(still);
  expect(still).toBe(turns(await renderNami({})));
});

test('starts over at a pulse on Reset', async () => {
  const wave = await renderNami({ inputs: { reset: pulse } });

  // From the pulse on it repeats what it did from the start.
  expect(wave[4800 + 1000]).toBeCloseTo(wave[1000]!, 2);
});
