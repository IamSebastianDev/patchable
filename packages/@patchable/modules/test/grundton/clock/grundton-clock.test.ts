import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonClock } from '../../../src/grundton/clock/grundton-clock.js';

const RATE = 48_000;

/**
 * How many pulses an output gives in a second at 150 beats per minute, with a
 * pulse at Reset after so many seconds, if any.
 */
const pulses = async (out: string, reset?: number) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const clock = instantiate(grundtonClock, context);
  clock.set('tempo', 150);
  if (reset) {
    const inlet = clock.inlet('reset');
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset: 1 });
    source.connect(inlet.node);
    source.start(reset);
    source.stop(reset + 0.01);
  }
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

test('starts the count again at a pulse at Reset', async () => {
  // Every eighth pulse comes 0.8 seconds apart, and Reset brings one forward.
  // It arrives between two pulses, so that the next is a fresh one.
  expect(await pulses('eighth', 0.19)).toBe(3);
});
