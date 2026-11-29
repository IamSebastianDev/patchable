import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonClock } from '../../src/grundton/grundton-clock.js';

const RATE = 48_000;

/** How many pulses an output gives in a second at 150 beats per minute. */
const pulses = async (out: string) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const clock = instantiate(grundtonClock, context);
  clock.set('tempo', 150);
  clock.connect(out, context.destination);
  await clock.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return samples.filter((value, at) => value > 0.5 && (at === 0 || samples[at - 1]! <= 0.5)).length;
};

// Two and a half beats of four pulses each, which every output starts with.
test.each([
  ['one', 10],
  ['half', 5],
  ['quarter', 3],
  ['eighth', 2],
])('pulses its %s output %i times', async (out, expected) => {
  expect(await pulses(out)).toBe(expected);
});
