import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mkAtt } from '../../src/standard/mk-att.js';
import { mkLfo } from '../../src/standard/mk-lfo.js';
import { mkMix } from '../../src/standard/mk-mix.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

type Played = {
  readonly spec: ModuleSpec;
  readonly out: string;
  /** Knobs and switches, as set. */
  readonly set?: Readonly<Record<string, number>>;
  /** A steady voltage into each of these input jacks. */
  readonly feed?: Readonly<Record<string, number>>;
};

/** A second of what comes out of a jack. */
const play = async ({ spec, out, set = {}, feed = {} }: Played) => {
  const context = offline();
  const module = instantiate(spec, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  Object.entries(feed).forEach(([jack, offset]) => {
    const source = new ConstantSourceNode(context, { offset });
    source.connect(module.inlet(jack).node);
    source.start();
  });
  module.connect(out, context.destination);

  return (await context.startRendering()).getChannelData(0);
};

const last = async (played: Played) => Math.round((await play(played)).at(-1)! * 100) / 100;

test('the mixer adds its channels, each at its level, under the main one', async () => {
  const given = { spec: mkMix, out: 'out', feed: { in1: 0.2, in2: 0.4 } };

  expect(await last({ ...given, set: { level1: 1, level2: 0.5, main: 1 } })).toBe(0.4);
  expect(await last({ ...given, set: { level1: 1, level2: 0.5, main: 0.5 } })).toBe(0.2);
});

test.each([
  [1, 0, 0.5],
  [-1, 0, -0.5],
  [0.5, 0.25, 0.5],
])('the attenuverter scales by %d and moves by %d', async (amount, shift, expected) => {
  const set = { a_amount: amount, a_offset: shift };

  expect(await last({ spec: mkAtt, out: 'a_out', set, feed: { a_in: 0.5 } })).toBe(expected);
});

test('the attenuverter gives its offset as a voltage with nothing patched in', async () => {
  expect(await last({ spec: mkAtt, out: 'b_out', set: { b_offset: -0.75 } })).toBe(-0.75);
});

test.each([
  ['bi', -1, 1],
  ['uni', 0, 1],
])('the lfo swings its %s output from %d to %d', async (out, low, high) => {
  const samples = await play({ spec: mkLfo, out, set: { rate: 2 } });

  expect(Math.min(...samples)).toBeCloseTo(low, 2);
  expect(Math.max(...samples)).toBeCloseTo(high, 2);
});

test('a volt at the rate input doubles the rate of the lfo', async () => {
  const samples = await play({ spec: mkLfo, out: 'bi', set: { rate: 5 }, feed: { rate_cv: 1 } });
  const cycles = samples.filter((sample, at) => at > 0 && samples[at - 1]! < 0 && sample >= 0);

  expect(cycles.length).toBeGreaterThanOrEqual(9);
  expect(cycles.length).toBeLessThanOrEqual(10);
  expect(samples).toHaveLength(SAMPLE_RATE);
});
