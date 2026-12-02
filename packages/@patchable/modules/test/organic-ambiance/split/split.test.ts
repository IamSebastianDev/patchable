import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { split } from '../../../src/organic-ambiance/split/split.js';

const RATE = 8_000;

/** Ten pulses a second at Clock, and what comes out of a jack while they run. */
const clocked = async (out: string, set: Readonly<Record<string, number>> = {}) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(split, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  const buffer = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
  buffer.copyToChannel(
    Float32Array.from({ length: RATE * 2 }, (_, at) => Number(((at / RATE) * 10) % 1 < 0.5)),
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

  // Early in each of the first fourteen steps.
  return Array.from({ length: 14 }, (_, step) => samples[Math.round((step / 10 + 0.02) * RATE)]!);
};

/** Notes 1 to 7 as 12 semitones apart as they come, and steps 2 and 5 off. */
const set = {
  note1: 0,
  note2: 2,
  note3: 4,
  note4: 5,
  note5: 7,
  note6: 9,
  note7: 11,
  play1: 1,
  play2: 0,
  play3: 1,
  play4: 1,
  play5: 0,
  play6: 1,
  play7: 1,
};

test('plays only the steps switched on, seven to a round', async () => {
  const round = [1, 0, 1, 1, 0, 1, 1];

  expect(await clocked('gate', set)).toEqual([...round, ...round]);
});

test('holds the pitch through a step that is off', async () => {
  const semitones = (await clocked('pitch', set)).map((value) => Math.round(value * 12));

  expect(semitones.slice(0, 7)).toEqual([0, 0, 4, 5, 5, 9, 11]);
});
