import { expect, test } from 'vitest';
import { LENGTH, renderTsuru } from '../../fixtures/render-tsuru.js';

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

  // Within a hertz or so, for its own drift.
  expect(Math.abs(heard - hz)).toBeLessThan(3);
});

test.each(['sine', 'tri', 'saw', 'sqr'] as const)('sounds at %s', async (output) => {
  expect(pitch(await renderTsuru({ output }))).toBeGreaterThan(190);
});
