import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonClock } from '../../src/grundton/grundton-clock.js';

const RATE = 48_000;
/** An outside pulse every so many seconds, each half as long. */
const EVERY = 0.05;
const PULSES = 16;

/** Which of sixteen outside pulses an output lets through, as `x` and `.`. */
const pattern = async (out: string, knobs: Readonly<Record<string, number>> = {}) => {
  const context = new OfflineAudioContext(1, RATE * EVERY * PULSES, RATE);
  const clock = instantiate(grundtonClock, context);
  Object.entries(knobs).forEach(([knob, value]) => clock.set(knob, value));

  const buffer = new AudioBuffer({ length: context.length, sampleRate: RATE });
  buffer.copyToChannel(
    Float32Array.from({ length: context.length }, (_, at) =>
      (at / RATE) % EVERY < EVERY / 2 ? 1 : 0,
    ),
    0,
  );
  const inlet = clock.inlet('clock');
  inlet.occupy();
  const source = new AudioBufferSourceNode(context, { buffer });
  source.connect(inlet.node);
  source.start();

  clock.connect(out, context.destination);
  await clock.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Array.from({ length: PULSES }, (_, pulse) =>
    samples[Math.round((pulse + 0.25) * EVERY * RATE)]! > 0.5 ? 'x' : '.',
  ).join('');
};

test('keeps its own time until a clock is patched in', async () => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const clock = instantiate(grundtonClock, context);
  clock.set('tempo', 300);
  clock.set('ticks', 2);
  clock.connect('one', context.destination);
  await clock.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  // Five beats a second, two pulses each.
  expect(
    samples.filter((value, at) => value > 0.5 && (at === 0 || samples[at - 1]! <= 0.5)),
  ).toHaveLength(10);
});

test('passes an outside clock on, and divides it', async () => {
  expect(await pattern('one')).toBe('xxxxxxxxxxxxxxxx');
  expect(await pattern('quarter')).toBe('x...x...x...x...');
});

test('spreads hits evenly over steps', async () => {
  expect(await pattern('a', { a_hits: 4, a_steps: 16 })).toBe('x...x...x...x...');
  expect(await pattern('a', { a_hits: 3, a_steps: 8 })).toBe('x..x..x.x..x..x.');
  expect(await pattern('b', { b_hits: 5, b_steps: 8 })).toBe('x.x.xx.xx.x.xx.x');
});

test('turns a rhythm to start further on', async () => {
  expect(await pattern('a', { a_hits: 4, a_steps: 16, a_turn: 1 })).toBe('...x...x...x...x');
});

test('plays nothing with no hits, and every pulse with as many hits as steps', async () => {
  expect(await pattern('a', { a_hits: 0 })).toBe('................');
  expect(await pattern('a', { a_hits: 16, a_steps: 4 })).toBe('xxxxxxxxxxxxxxxx');
});
