import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonOscillator } from '../../../src/grundton/oscillator/grundton-oscillator.js';
import { listen } from '../../fixtures/listen.js';
import { offline } from '../../fixtures/offline.js';

type Played = {
  readonly out?: string;
  readonly knobs?: Readonly<Record<string, number>>;
  /** The steady voltage at each patched jack. */
  readonly into?: Readonly<Record<string, number>>;
};

/** How high an output sounds, tuned to 220 Hz unless said otherwise. */
const pitch = async ({ out = 'sine', knobs = {}, into = {} }: Played) => {
  const context = offline();
  const oscillator = instantiate(grundtonOscillator, context);
  Object.entries({ freq: 220, ...knobs }).forEach(([knob, value]) => oscillator.set(knob, value));
  Object.entries(into).forEach(([jack, offset]) => {
    const inlet = oscillator.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  oscillator.connect(out, context.destination);
  await oscillator.ready;

  return (await listen(context))[0]!.hertz;
};

test.each(['sine', 'tri', 'saw', 'sq'])('sounds %s at its frequency', async (out) => {
  expect(await pitch({ out })).toBe(220);
});

test('goes up an octave for each volt at V/Oct', async () => {
  expect(await pitch({ into: { voct: 1 } })).toBe(440);
});

test('lets FM move the pitch only as far as its knob', async () => {
  expect(await pitch({ into: { fm_in: 1 } })).toBe(220);
  expect(await pitch({ into: { fm_in: 1 }, knobs: { fm: 1200 } })).toBe(440);
});
