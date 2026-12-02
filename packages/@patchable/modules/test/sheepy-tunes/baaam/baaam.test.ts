import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { baaam } from '../../../src/sheepy-tunes/baaam/baaam.js';

const RATE = 48_000;

type Hit = {
  readonly knobs?: Readonly<Record<string, number>>;
  /** The steady voltage at each patched jack, besides the trigger. */
  readonly into?: Readonly<Record<string, number>>;
};

/** One kick: how loud it starts and still is, and how high it settles. */
const hit = async ({ knobs = {}, into = {} }: Hit = {}) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const kick = instantiate(baaam, context);
  Object.entries(knobs).forEach(([knob, value]) => kick.set(knob, value));
  Object.entries({ trig_in: 1, ...into }).forEach(([jack, offset]) => {
    const inlet = kick.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  kick.connect('kick_out', context.destination);
  await kick.ready;

  const samples = (await context.startRendering()).getChannelData(0);
  const peak = (from: number, to: number) =>
    samples.subarray(from * RATE, to * RATE).reduce((max, at) => Math.max(max, Math.abs(at)), 0);
  const rises = samples
    .subarray(0.2 * RATE, 0.4 * RATE)
    .reduce(
      (count, at, index, all) => count + (index && all[index - 1]! < 0 && at >= 0 ? 1 : 0),
      0,
    );

  return { start: peak(0, 0.05), late: peak(0.5, 0.6), hertz: rises * 5 };
};

test('strikes at once, settles at its tune and dies away', async () => {
  const { start, late, hertz } = await hit();

  expect(start).toBeGreaterThan(0.8);
  expect(late).toBeLessThan(0.01);
  expect(hertz).toBe(50);
});

test('rings on as long as Decay has it', async () => {
  expect((await hit({ knobs: { decay: 3 } })).late).toBeGreaterThan(0.1);
});

test('goes up an octave for a volt at V/Oct', async () => {
  expect((await hit({ into: { tune_in: 1 } })).hertz).toBe(100);
});

test('is as loud as what is patched to Gain', async () => {
  expect((await hit({ into: { gain_in: 0.5 } })).start).toBeCloseTo(0.5, 1);
});
