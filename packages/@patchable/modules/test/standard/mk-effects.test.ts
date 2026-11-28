import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mkDelay } from '../../src/standard/mk-delay.js';
import { mkRnd } from '../../src/standard/mk-rnd.js';
import { mkVerb } from '../../src/standard/mk-verb.js';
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

/** On for the first hundredth of a second. */
const blip = (time: number) => Number(time < 0.01);

test('the delay repeats a sound, each time more quietly', async () => {
  const set = { time: 0.2, feedback: 0.5, mix: 1, tone: 12000 };

  const heard = await play({ spec: mkDelay, out: 'out', set, feed: { in: blip } });

  expect(heard.peak(0, 0.1)).toBeLessThan(0.01);
  expect(heard.peak(0.19, 0.25)).toBeGreaterThan(0.8);
  expect(heard.peak(0.39, 0.46)).toBeGreaterThan(0.3);
  expect(heard.peak(0.39, 0.46)).toBeLessThan(0.7);
});

test('the delay with no mix passes only what comes in', async () => {
  const heard = await play({ spec: mkDelay, out: 'out', set: { mix: 0 }, feed: { in: blip } });

  expect(heard.at(0.005)).toBeCloseTo(1, 2);
  expect(heard.peak(0.1, 1)).toBeLessThan(0.01);
});

test('the reverb rings on after the sound is over', async () => {
  const set = { mix: 1, decay: 2 };

  const heard = await play({ spec: mkVerb, out: 'out', set, feed: { in: blip } });

  expect(heard.peak(0.3, 0.5)).toBeGreaterThan(0.001);
});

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
