import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { dewdrops } from '../../../src/nada-instruments/dewdrops/dewdrops.js';

const RATE = 48_000;
type Options = {
  readonly settings?: Readonly<Record<string, number>>;
  readonly until?: number;
  readonly later?: readonly (readonly [at: number, control: string, value: number])[];
  readonly seconds?: number;
  readonly right?: boolean;
};

const heard = async ({
  settings = {},
  until = 2,
  later = [],
  seconds = 2,
  right = false,
}: Options = {}) => {
  const context = new OfflineAudioContext(2, RATE * seconds, RATE);
  const module = instantiate(dewdrops, context);
  Object.entries({ mix: 1, reverb: 0, time: 0, density: -0.7, ...settings }).forEach(
    ([id, value]) => module.set(id, value),
  );
  const merger = new ChannelMergerNode(context, { numberOfInputs: 2 });
  const leftEnd = new GainNode(context);
  const rightEnd = new GainNode(context);
  module.connect('out_l', leftEnd);
  module.connect('out_r', rightEnd);
  leftEnd.connect(merger, 0, 0);
  rightEnd.connect(merger, 0, 1);
  merger.connect(context.destination);
  const input = module.inlet(right ? 'in_r' : 'in_l');
  input.occupy();
  const oscillator = new OscillatorNode(context, { frequency: 200 });
  oscillator.connect(input.node);
  oscillator.start();
  oscillator.stop(until);
  await module.ready;
  await new Promise((resolve) => setTimeout(resolve, 150));
  const changes = later.map(([at, control, value]) =>
    context.suspend(at).then(async () => {
      module.set(control, value);
      await context.resume();
    }),
  );
  const buffer = await context.startRendering();
  await Promise.all(changes);
  expect(module.faults()).toEqual({});
  module.dispose();
  const left = buffer.getChannelData(0);
  const loud = (from: number, to: number) => {
    const samples = left.subarray(from * RATE, to * RATE);
    return Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
  };
  return { left, right: buffer.getChannelData(1), loud };
};

test.each([false, true])(
  'plays live grains in stereo from either single input (right: %s)',
  async (right) => {
    const audio = await heard({ right });
    expect(audio.loud(0.5, 1)).toBeGreaterThan(0.1);
    expect(audio.left).toEqual(audio.right);
  },
);

test('density at noon is silent when fully wet', async () => {
  const audio = await heard({ settings: { density: 0 } });
  expect(audio.loud(0, 2)).toBe(0);
});

test('a short Seed press leaves the instrument in gated mode', async () => {
  const audio = await heard({
    later: [
      [0.1, 'seed', 1],
      [0.2, 'seed', 0],
    ],
  });
  expect(audio.loud(0.6, 2)).toBe(0);
});

test('a frozen recording survives the input stopping', async () => {
  const settings = { time: 0.03 };
  const gone = await heard({ settings, until: 0.6 });
  const held = await heard({ settings, until: 0.6, later: [[0.55, 'freeze', 1]] });
  expect(gone.loud(1.3, 1.8)).toBeLessThan(0.001);
  expect(held.loud(1.3, 1.8)).toBeGreaterThan(0.1);
});

test('infinite size acts as a delay even with density at noon', async () => {
  const audio = await heard({ settings: { size: 1, density: -0.5, shape: 0 }, until: 0.1 });
  expect(audio.loud(0, 0.1)).toBe(0);
  expect(audio.loud(0.24, 0.3)).toBeGreaterThan(0.1);
});

test('reversed grains and full feedback stay finite', async () => {
  const audio = await heard({ settings: { size: 0.15, time: 0.01, feedback: 1, density: 1 } });
  expect(audio.loud(0.5, 1)).toBeGreaterThan(0.02);
  expect(audio.left.every((value) => Number.isFinite(value) && Math.abs(value) <= 10)).toBe(true);
});

test('reverb follows the dry/wet blend, so it can also reverberate the dry signal', async () => {
  const audio = await heard({ settings: { mix: 0, reverb: 1, density: 0 }, until: 0.2 });
  expect(audio.loud(0.5, 1)).toBeGreaterThan(0.005);
});
