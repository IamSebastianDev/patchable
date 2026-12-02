import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { baaah } from '../../../src/sheepy-tunes/baaah/baaah.js';
import { listen } from '../../fixtures/listen.js';
import { offline } from '../../fixtures/offline.js';

type Played = {
  readonly out?: string;
  readonly knobs?: Readonly<Record<string, number>>;
  /** The steady voltage at each patched jack. */
  readonly into?: Readonly<Record<string, number>>;
};

/** An output as it sounds, at 2' (a middle C) unless said otherwise. */
const play = async ({ out = 'sine_out', knobs = {}, into = {} }: Played) => {
  const context = offline();
  const oscillator = instantiate(baaah, context);
  Object.entries({ oct: 2, ...knobs }).forEach(([knob, value]) => oscillator.set(knob, value));
  Object.entries(into).forEach(([jack, offset]) => {
    const inlet = oscillator.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  oscillator.connect(out, context.destination);
  await oscillator.ready;

  return (await listen(context))[0]!;
};

test.each(['sine_out', 'tri_out', 'saw_out', 'square_out', 'even_out'])(
  'sounds %s at its pitch',
  async (out) => {
    const { hertz, peak } = await play({ out });

    expect(hertz).toBe(260);
    expect(peak).toBeGreaterThan(0.8);
    expect(peak).toBeLessThan(1.2);
  },
);

test('goes up an octave for each step, and for each volt at V/Oct or FM', async () => {
  expect((await play({ knobs: { oct: 3 } })).hertz).toBe(520);
  expect((await play({ into: { voct_1_in: 1 } })).hertz).toBe(520);
  expect((await play({ into: { voct_1_in: 1, voct_2_in: 1 } })).hertz).toBe(1050);
  expect((await play({ into: { fm_in: 1 } })).hertz).toBe(520);
});

test('tunes up by semitones', async () => {
  expect((await play({ knobs: { tune: 7 } })).hertz).toBe(390);
});

test('keeps the triangle straight, with no spikes', async () => {
  const context = offline();
  const oscillator = instantiate(baaah, context);
  oscillator.set('oct', 2);
  oscillator.connect('tri_out', context.destination);
  await oscillator.ready;

  const samples = (await context.startRendering()).getChannelData(0);
  const steps = samples
    .slice(1000)
    .map((sample, index) => Math.abs(sample - samples[999 + index]!));

  // A quarter of a period takes it from the middle to a peak, in even steps.
  expect(Math.max(...steps)).toBeLessThan(0.05);
});
