import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { pebbles } from '../../../src/nada-instruments/pebbles/pebbles.js';

const RATE = 48_000;

/*
 * Four seconds of one of the outputs, 32 beats of the clock. The dice are not
 * seeded, so it is heard long enough to leave chance nothing to decide: in half
 * the time, X1 or X3 stayed on two notes or fewer about 3 times in 1000, and here
 * about once in a million.
 */
const heard = async (out: string, settings: Readonly<Record<string, number>> = {}) => {
  const context = new OfflineAudioContext(1, RATE * 4, RATE);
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

  expect(beats(two)).toBeGreaterThan(30);
  expect(beats(one)).toBeGreaterThan(0);
  expect(beats(three)).toBeGreaterThan(0);
});

test.each(['x1', 'x2', 'x3'])('moves %s within two octaves, on notes', async (out) => {
  // Each voltage it passed through, once: too many samples to spread into `min`.
  const voltages = [...new Set(await heard(out, { spread: 0.67 }))];

  expect(voltages.length).toBeGreaterThan(2);
  expect(Math.min(...voltages)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...voltages)).toBeLessThanOrEqual(2);
  expect(voltages.every((value) => Math.abs(value * 12 - Math.round(value * 12)) < 0.001)).toBe(
    true,
  );
});

test('holds one voltage with Spread all the way down', async () => {
  const samples = await heard('x2', { spread: 0 });

  expect(new Set(samples.slice(RATE)).size).toBe(1);
});
