import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonFilter } from '../../../src/grundton/filter/grundton-filter.js';

const RATE = 48_000;

type Played = {
  readonly knobs?: Readonly<Record<string, number>>;
  /** A tone to send in, in Hz. */
  readonly tone?: number;
  /** The steady voltage at each other patched jack. */
  readonly into?: Readonly<Record<string, number>>;
  readonly out?: string;
};

/** A second of one output. */
const heard = async ({ knobs = {}, tone, into = {}, out = 'out' }: Played) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const filter = instantiate(grundtonFilter, context);
  Object.entries(knobs).forEach(([knob, value]) => filter.set(knob, value));

  const feed = (jack: string, source: AudioScheduledSourceNode) => {
    const inlet = filter.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  };
  if (tone) feed('in', new OscillatorNode(context, { frequency: tone }));
  Object.entries(into).forEach(([jack, offset]) =>
    feed(jack, new ConstantSourceNode(context, { offset })),
  );

  filter.connect(out, context.destination);
  await filter.ready;

  return (await context.startRendering()).getChannelData(0);
};

/** The loudest between two points in time, in seconds. */
const peak = (samples: Float32Array, from: number, to = 1) =>
  samples
    .subarray(RATE * from, RATE * to)
    .reduce((most, value) => Math.max(most, Math.abs(value)), 0);

/** Over the last half second, rising zero crossings twice over are Hertz. */
const pitch = (samples: Float32Array) => {
  const end = samples.subarray(RATE / 2);

  return end.filter((value, at) => at > 0 && end[at - 1]! < 0 && value >= 0).length * 2;
};

test('takes away what lies above the cutoff', async () => {
  const knobs = { cutoff: 1000, res: 0.2 };

  expect(peak(await heard({ knobs, tone: 100 }), 0.5)).toBeGreaterThan(0.9);
  expect(peak(await heard({ knobs, tone: 8000 }), 0.5)).toBeLessThan(0.05);
});

test('says nothing by itself while Resonance is below the top', async () => {
  expect(peak(await heard({ knobs: { res: 0.7 } }), 0)).toBeLessThan(0.001);
});

test.each([110, 440, 2000])('sings at %i Hz by itself with Resonance up', async (cutoff) => {
  const samples = await heard({ knobs: { cutoff, res: 1 } });

  expect(Math.abs(pitch(samples) - cutoff)).toBeLessThanOrEqual(cutoff * 0.01 + 2);
  expect(peak(samples, 0.5)).toBeGreaterThan(0.5);
  expect(peak(samples, 0.5)).toBeLessThan(1.6);
});

test('plays an octave up for each volt at V/Oct', async () => {
  const samples = await heard({ knobs: { cutoff: 220, res: 1 }, into: { voct: 1 } });

  expect(Math.abs(pitch(samples) - 440)).toBeLessThanOrEqual(6);
});

test('rings when pinged, and dies away', async () => {
  const samples = await heard({ knobs: { cutoff: 200, res: 0.7 }, into: { ping: 1 } });

  expect(peak(samples, 0, 0.05)).toBeGreaterThan(0.3);
  expect(peak(samples, 0.5)).toBeLessThan(0.01);
});

test('stays within bounds when a loud tone hits its resonance', async () => {
  const samples = await heard({ knobs: { cutoff: 440, res: 1, drive: 1 }, tone: 440 });

  expect(peak(samples, 0)).toBeLessThan(4);
});
