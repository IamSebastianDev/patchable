import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { drizzle } from '../../../src/nada-instruments/drizzle/drizzle.js';

const RATE = 48_000;

/** A second of a sine at 200 Hz. */
const tone = Float32Array.from({ length: RATE }, (_, at) =>
  Math.sin((2 * Math.PI * 200 * at) / RATE),
);

// What is told is still on its way to or from the audio thread.
const arrive = () => new Promise((resolve) => setTimeout(resolve, 150));

type Options = {
  readonly settings?: Readonly<Record<string, number>>;
  /** Until when a tone is played in, in seconds. */
  readonly until?: number;
  /** What is set while it plays, and when, in seconds. */
  readonly later?: readonly (readonly [at: number, control: string, value: number])[];
};

/** A second of the left output, blended all the way to the pieces. */
const heard = async ({ settings = {}, until = 1, later = [] }: Options = {}) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const module = instantiate(drizzle, context);
  const set = { blend: 1, density: -0.5, size: 0.4, position: 0, ...settings };
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  module.connect('out_l', context.destination);

  const inlet = module.inlet('in_l');
  inlet.occupy();
  const buffer = context.createBuffer(1, RATE, RATE);
  buffer.copyToChannel(tone, 0);
  const source = new AudioBufferSourceNode(context, { buffer });
  source.connect(inlet.node);
  source.start();
  source.stop(until);
  await module.ready;
  await arrive();
  const changed = later.map(([at, control, value]) =>
    context.suspend(at).then(() => {
      module.set(control, value);
      return context.resume();
    }),
  );
  const samples = (await context.startRendering()).getChannelData(0);
  await Promise.all(changed);

  const between = (from: number, to: number) => samples.slice(from * RATE, to * RATE);
  const loud = (from: number, to: number) =>
    Math.sqrt(
      between(from, to).reduce((sum, value) => sum + value * value, 0) / ((to - from) * RATE),
    );
  return { loud, samples };
};

test('plays pieces of the live input', async () => {
  const { loud } = await heard();

  expect(loud(0.5, 1)).toBeGreaterThan(0.1);
});

test('has no pieces with Density in the middle', async () => {
  const { loud } = await heard({ settings: { density: 0 } });

  expect(loud(0, 1)).toBe(0);
});

test('plays on from what it holds once frozen, and not without', async () => {
  const settings = { size: 0.3, position: 0 };
  const gone = await heard({ settings, until: 0.4 });
  const held = await heard({ settings, until: 0.4, later: [[0.35, 'freeze', 1]] });

  // What is left is the tail of the room, which Reverb starts with some of.
  expect(gone.loud(0.7, 1)).toBeLessThan(0.05);
  expect(held.loud(0.7, 1)).toBeGreaterThan(0.1);
});

test('turns the mix with the Blend knob until Select moves it on', async () => {
  // No pieces, so that only the dry input is there to be heard.
  const settings = { density: 0 };
  const mixed = await heard({ settings, later: [[0.4, 'blend', 0]] });
  const moved = await heard({
    settings,
    later: [
      [0.2, 'select', 1],
      [0.4, 'blend', 0],
    ],
  });

  expect(mixed.loud(0.7, 1)).toBeGreaterThan(0.1);
  expect(moved.loud(0.7, 1)).toBeLessThan(0.005);
});

test('stays within bounds with feedback and everything turned up', async () => {
  const { samples } = await heard({
    settings: { density: 1, size: 0.6 },
    // Spread, then feedback, then reverb, each turned all the way up.
    later: [1, 2, 3].flatMap((step) => [
      [step * 0.1, 'select', 1] as const,
      [step * 0.1 + 0.03, 'blend', 1 - step * 0.001] as const,
      [step * 0.1 + 0.06, 'select', 0] as const,
    ]),
  });

  expect(samples.every((value) => Number.isFinite(value) && Math.abs(value) < 8)).toBe(true);
});
