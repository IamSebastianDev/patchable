import { expect, test } from 'vitest';
import { kodama } from '../../../src/kirie/kodama/kodama.js';
import { renderModule } from '../../fixtures/render-module.js';

const LENGTH = 72000;
const settings = { time: 0.1, repeat: 0.5, warp: 0, mix: 0.5 };

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'out' | 'echo';
};

const renderKodama = async ({ inputs, values, output = 'out' }: Options) => {
  const heard = await renderModule({
    spec: kodama,
    length: LENGTH,
    values: { ...settings, ...values },
    inputs,
    outputs: [output],
  });

  return heard(output);
};

// A short burst, late enough for the time to have settled at the knob.
const START = 24000;
const SPACE = 4800;
const burst = Float32Array.from({ length: LENGTH }, (_, frame) =>
  frame >= START && frame < START + 480 ? Math.sin((2 * Math.PI * 500 * frame) / 48000) : 0,
);

/** The loudest of what is heard around the nth echo, 0 being the burst itself. */
const around = (samples: Float32Array, nth: number) =>
  samples
    .subarray(START + nth * SPACE - 100, START + nth * SPACE + 1000)
    .reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

test('echoes the sound at the set time, each time fainter', async () => {
  const heard = await renderKodama({ inputs: { in: burst }, output: 'echo' });

  expect(around(heard, 0)).toBeLessThan(0.01);
  expect(around(heard, 1)).toBeGreaterThan(0.2);
  expect(around(heard, 2)).toBeGreaterThan(0.05);
  expect(around(heard, 2)).toBeLessThan(around(heard, 1));
});

test('passes only the dry sound with Mix fully left', async () => {
  const heard = await renderKodama({ inputs: { in: burst }, values: { mix: 0 } });

  expect(around(heard, 0)).toBeGreaterThan(0.9);
  expect(around(heard, 1)).toBeLessThan(0.01);
});

test('throws the echo time by the Time input, as far as Warp says', async () => {
  const later = new Float32Array(LENGTH).fill(0.5);
  const heard = await renderKodama({
    inputs: { in: burst, time_cv: later },
    values: { warp: 0.2 },
    output: 'echo',
  });

  // A tenth of a second more than the knob: the first echo comes where the second would.
  expect(around(heard, 1)).toBeLessThan(0.01);
  expect(around(heard, 2)).toBeGreaterThan(0.2);
});
