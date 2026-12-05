import { expect, test } from 'vitest';
import { tsuki } from '../../../src/kirie/tsuki/tsuki.js';
import { renderModule } from '../../fixtures/render-module.js';

const LENGTH = 24000;
const settings = { attack: 0.01, decay: 0.05, sustain: 0.5, release: 0.05, curve: 0.5 };

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'out';
};

const renderTsuki = async ({ inputs, values, output = 'out' }: Options) => {
  const heard = await renderModule({
    spec: tsuki,
    length: LENGTH,
    values: { ...settings, ...values },
    inputs,
    outputs: [output],
  });

  return heard(output);
};

/** Up for the first half. */
const half = Float32Array.from({ length: LENGTH }, (_, frame) => Number(frame < LENGTH / 2));

test.each(['gate', 'hold'])('stays at sustain while %s is up, then dies away', async (jack) => {
  const out = await renderTsuki({ inputs: { [jack]: half } });

  expect(out[LENGTH / 2 - 1]).toBeCloseTo(0.5, 2);
  expect(out[LENGTH - 1]).toBeLessThan(0.01);
});

test('stays up under Hold when the gate falls', async () => {
  const out = await renderTsuki({
    inputs: { gate: half, hold: new Float32Array(LENGTH).fill(1) },
  });

  expect(out[LENGTH - 1]).toBeCloseTo(0.5, 2);
});
