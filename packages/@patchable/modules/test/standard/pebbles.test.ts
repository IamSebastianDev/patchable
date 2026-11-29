import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { pebbles } from '../../src/standard/pebbles.js';

const RATE = 48_000;

/** Two seconds of one of the outputs. */
const heard = async (out: string, settings: Readonly<Record<string, number>> = {}) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(pebbles, context);
  Object.entries({ rate: 300, ...settings }).forEach(([control, value]) =>
    module.set(control, value),
  );
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0);
};

test('puts out a gate for every step on its clock', async () => {
  const samples = await heard('t3');
  const rises = samples.filter((value, at) => at > 0 && samples[at - 1]! < 0.5 && value >= 0.5);

  // Ten steps a second, for two seconds.
  expect(rises.length).toBeGreaterThan(15);
});

test('gives each step to one of the two gates, as Bias weighs it', async () => {
  const none = await heard('t2', { gate_bias: 0 });
  const all = await heard('t1', { gate_bias: 0 });

  expect(Math.max(...none)).toBe(0);
  expect(Math.max(...all)).toBe(1);
});

test('puts voltages on the notes, no further than Spread lets', async () => {
  const wide = await heard('x1', { spread: 1 });
  const still = await heard('x1', { spread: 0 });

  expect(new Set(wide).size).toBeGreaterThan(3);
  expect(Math.max(...wide.map(Math.abs))).toBeLessThanOrEqual(2);
  expect(Math.max(...still.map(Math.abs))).toBeLessThan(0.01);
});
