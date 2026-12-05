import { expect, test } from 'vitest';
import { take } from '../../../src/kirie/take/take.js';
import { renderModule } from '../../fixtures/render-module.js';

const LENGTH = 4800;
const settings = { level1: 0, amount1: 1, level2: 0, amount2: 1 };

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'out1' | 'out2';
};

const renderTake = async ({ inputs, values, output = 'out1' }: Options) => {
  const heard = await renderModule({
    spec: take,
    length: LENGTH,
    values: { ...settings, ...values },
    inputs,
    outputs: [output],
  });

  return heard(output);
};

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
