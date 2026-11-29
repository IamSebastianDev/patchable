import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { pebbles } from '../../src/standard/pebbles.js';

const RATE = 48_000;

/** Two seconds of one of the outputs. */
const heard = async (out: string, settings: Readonly<Record<string, number>> = {}) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(pebbles, context);
  Object.entries({ rate: 480, ...settings }).forEach(([control, value]) =>
    module.set(control, value),
  );
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0);
};

const beats = (samples: Float32Array) =>
  samples.filter((value, at) => value > 0.5 && (at === 0 || samples[at - 1]! <= 0.5)).length;

test('keeps a clock on T2, and shares its beats between T1 and T3', async () => {
  const [one, two, three] = [await heard('t1'), await heard('t2'), await heard('t3')];

  expect(beats(two)).toBeGreaterThan(14);
  expect(beats(one)).toBeGreaterThan(0);
  expect(beats(three)).toBeGreaterThan(0);
});

test.each(['x1', 'x2', 'x3'])('moves %s within two octaves, on notes', async (out) => {
  const samples = await heard(out, { spread: 0.67 });

  expect(new Set(samples).size).toBeGreaterThan(2);
  expect(Math.min(...samples)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...samples)).toBeLessThanOrEqual(2);
  expect(samples.every((value) => Math.abs(value * 12 - Math.round(value * 12)) < 0.001)).toBe(
    true,
  );
});

test('holds one voltage with Spread all the way down', async () => {
  const samples = await heard('x2', { spread: 0 });

  expect(new Set(samples.slice(RATE)).size).toBe(1);
});
