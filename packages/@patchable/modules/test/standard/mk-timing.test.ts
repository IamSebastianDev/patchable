import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mkClk } from '../../src/standard/mk-clk.js';
import { mkQnt } from '../../src/standard/mk-qnt.js';
import { mkSlew } from '../../src/standard/mk-slew.js';
import { mkSwitch } from '../../src/standard/mk-switch.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

type Played = {
  readonly spec: ModuleSpec;
  readonly out: string;
  /** Knobs and switches, as set. */
  readonly set?: Readonly<Record<string, number>>;
  /** What each of these input jacks is fed, over time in seconds. */
  readonly feed?: Readonly<Record<string, (time: number) => number>>;
};

/** A second of what comes out of a jack, read at the times asked. */
const play = async ({ spec, out, set = {}, feed = {} }: Played, times: readonly number[]) => {
  const context = offline();
  const module = instantiate(spec, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  Object.entries(feed).forEach(([jack, at]) => {
    const buffer = new AudioBuffer({ length: SAMPLE_RATE, sampleRate: SAMPLE_RATE });
    buffer.copyToChannel(
      Float32Array.from({ length: SAMPLE_RATE }, (_, index) => at(index / SAMPLE_RATE)),
      0,
    );
    const source = new AudioBufferSourceNode(context, { buffer });
    source.connect(module.inlet(jack).node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return times.map((time) => Math.round(samples[Math.round(time * SAMPLE_RATE)]! * 100) / 100);
};

const constant = (value: number) => () => value;

// Five beats a second: each is on for the first tenth of its fifth.
test.each([
  ['one', [1, 1, 1, 1]],
  ['half', [1, 0, 1, 0]],
  ['quarter', [1, 0, 0, 0]],
])('the clock gives its %s output', async (out, expected) => {
  const set = { tempo: 300 };

  expect(await play({ spec: mkClk, out, set }, [0.07, 0.27, 0.47, 0.67])).toEqual(expected);
});

test('the quantizer snaps into its scale, after moving by semitones', async () => {
  // C sharp, which major has not, is snapped down to C; two semitones up it is D sharp, down to D.
  const given = { spec: mkQnt, out: 'out', feed: { in: constant(1 / 12) } };

  expect(await play({ ...given, set: { scale: 1 } }, [0.5])).toEqual([0]);
  expect(await play({ ...given, set: { scale: 1, shift: 2 } }, [0.5])).toEqual([0.17]);
});

test('slew takes its time to rise', async () => {
  const given = { spec: mkSlew, out: 'out', set: { rise: 1 }, feed: { in: constant(1) } };

  expect(await play(given, [0.25, 0.75])).toEqual([0.25, 0.75]);
});

// An input with nothing in it takes its turn too, as silence.
test('the switch moves on through its inputs, a pulse at a time', async () => {
  const feed = {
    in1: constant(0.1),
    in2: constant(0.2),
    // Pulses at 0.2 and 0.6 seconds.
    step: (time: number) => Number((time > 0.2 && time < 0.3) || (time > 0.6 && time < 0.7)),
  };

  expect(await play({ spec: mkSwitch, out: 'out', feed }, [0.1, 0.4, 0.8])).toEqual([0.1, 0.2, 0]);
});
