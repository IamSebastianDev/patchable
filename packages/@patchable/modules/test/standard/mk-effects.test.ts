import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mkRnd } from '../../src/standard/mk-rnd.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

type Played = {
  readonly spec: ModuleSpec;
  readonly out: string;
  /** Knobs, as set. */
  readonly set?: Readonly<Record<string, number>>;
  /** What each of these input jacks is fed, over time in seconds. */
  readonly feed?: Readonly<Record<string, (time: number) => number>>;
};

/** A second of what comes out of a jack, read at a time. */
const play = async ({ spec, out, set = {}, feed = {} }: Played) => {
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

  return {
    at: (time: number) => samples[Math.round(time * SAMPLE_RATE)]!,
    /** The loudest between two times. */
    peak: (from: number, to: number) =>
      samples
        .subarray(from * SAMPLE_RATE, to * SAMPLE_RATE)
        .reduce((max, sample) => Math.max(max, Math.abs(sample)), 0),
  };
};

test('random takes a new voltage at each beat and holds it', async () => {
  // Five beats a second.
  const heard = await play({ spec: mkRnd, out: 'stepped', set: { tempo: 300 } });

  expect(heard.at(0.15)).toBe(heard.at(0.1));
  expect(heard.at(0.35)).not.toBe(heard.at(0.15));
});

test('the sample and hold keeps what was there when triggered', async () => {
  const feed = { hold_in: (time: number) => time, hold_trig: (time: number) => Number(time > 0.5) };

  const heard = await play({ spec: mkRnd, out: 'hold_out', feed });

  expect(heard.at(0.9)).toBeCloseTo(0.5, 2);
});
