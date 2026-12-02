import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { weaves } from '../../../src/nada-instruments/weaves/weaves.js';

const RATE = 48_000;

/** A second of Out, with what is set while it plays, and when, in seconds. */
const heard = async (later: readonly (readonly [number, string, number])[] = []) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const module = instantiate(weaves, context);
  module.connect('out', context.destination);
  await module.ready;
  const changed = later.map(([at, control, value]) =>
    context.suspend(at).then(() => {
      module.set(control, value);
      return context.resume();
    }),
  );
  const samples = (await context.startRendering()).getChannelData(0);
  await Promise.all(changed);

  // The last half, where a press has taken hold.
  return samples.slice(RATE / 2);
};

const apart = (one: Float32Array, other: Float32Array) =>
  Math.sqrt(one.reduce((sum, value, at) => sum + (value - other[at]!) ** 2, 0) / one.length);

const press = (control: string, at: number) =>
  [
    [at, control, 1],
    [at + 0.05, control, 0],
  ] as const;

test('drones on its first model', async () => {
  const samples = await heard();

  expect(Math.max(...samples)).toBeGreaterThan(0.2);
});

test('moves to another model at a press of either button', async () => {
  const first = await heard();
  const pitched = await heard(press('pitched', 0.1));
  const noisy = await heard(press('noisy', 0.1));

  expect(apart(first, pitched)).toBeGreaterThan(0.05);
  expect(apart(first, noisy)).toBeGreaterThan(0.05);
});
