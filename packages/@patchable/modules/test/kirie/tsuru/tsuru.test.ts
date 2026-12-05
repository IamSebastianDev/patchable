import { expect, test } from 'vitest';
import { tsuru } from '../../../src/kirie/tsuru/tsuru.js';
import { renderModule } from '../../fixtures/render-module.js';

const LENGTH = 48000;
const settings = { pitch: 200, fine: 0, fm: 0 };

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'sine' | 'tri' | 'saw' | 'sqr';
};

const renderTsuru = async ({ inputs, values, output = 'sine' }: Options) => {
  const heard = await renderModule({
    spec: tsuru,
    length: LENGTH,
    values: { ...settings, ...values },
    inputs,
    outputs: [output],
  });

  return heard(output);
};

const steady = (value: number) => new Float32Array(LENGTH).fill(value);

/** How many times a second the wave rises through zero. */
const pitch = (samples: Float32Array) =>
  samples.reduce(
    (count, sample, at) => count + Number(at > 0 && samples[at - 1]! < 0 && sample >= 0),
    0,
  );

test.each([
  { moved: 'nothing', options: {}, hz: 200 },
  { moved: 'a volt at V/Oct', options: { inputs: { voct: steady(1) } }, hz: 400 },
  {
    moved: 'FM, as far as its knob says',
    options: { inputs: { fm_in: steady(1) }, values: { fm: 1200 } },
    hz: 400,
  },
  { moved: 'FM with its knob closed', options: { inputs: { fm_in: steady(1) } }, hz: 200 },
])('is pitched by $moved', async ({ options, hz }) => {
  const heard = pitch(await renderTsuru(options));

  // Within a few hertz, for its own drift and the part wave at either end.
  expect(Math.abs(heard - hz)).toBeLessThan(3);
});

test.each(['sine', 'tri', 'saw', 'sqr'] as const)('sounds at %s', async (output) => {
  expect(pitch(await renderTsuru({ output }))).toBeGreaterThan(190);
});
