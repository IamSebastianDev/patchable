import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { march } from '../../../src/organic-ambiance/march/march.js';

const RATE = 8_000;

/** Twenty pulses a second at Clock, and what comes out of a jack over two rounds. */
const clocked = async (out: string, set: Readonly<Record<string, number>>) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(march, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  const buffer = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
  buffer.copyToChannel(
    Float32Array.from({ length: RATE * 2 }, (_, at) => Number(((at / RATE) * 20) % 1 < 0.5)),
    0,
  );
  const source = new AudioBufferSourceNode(context, { buffer });
  const inlet = module.inlet('clock');
  inlet.occupy();
  source.connect(inlet.node);
  source.start();
  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  // Early in each of thirty-two steps.
  return Array.from({ length: 32 }, (_, step) => samples[Math.round((step / 20 + 0.01) * RATE)]!);
};

/** Hits on steps 1, 6 and 16 alone, each as hard as its knob says. */
const set = {
  ...Object.fromEntries(Array.from({ length: 16 }, (_, index) => [`hit${index + 1}`, 0])),
  hit1: 1,
  hit6: 1,
  hit16: 1,
  level1: 1,
  level6: 0.25,
  level16: 0.5,
};

test('hits on the steps switched on, sixteen to a round', async () => {
  const hits = (await clocked('gate', set)).flatMap((value, step) => (value > 0.5 ? [step] : []));

  expect(hits).toEqual([0, 5, 15, 16, 21, 31]);
});

test('gives how hard each hit is, and holds it until the next', async () => {
  const velocity = (await clocked('velocity', set)).map((value) => Math.round(value * 100) / 100);

  expect([velocity[0], velocity[3], velocity[5], velocity[14], velocity[15]]).toEqual([
    1, 1, 0.25, 0.25, 0.5,
  ]);
});
