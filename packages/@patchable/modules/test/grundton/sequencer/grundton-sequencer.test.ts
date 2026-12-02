import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonSequencer } from '../../../src/grundton/sequencer/grundton-sequencer.js';
import { offline, SAMPLE_RATE } from '../../fixtures/offline.js';

/** A second of one of its outputs, read at the times asked, five steps a second. */
const play = async (out: string, set: Record<string, number>, times: readonly number[]) => {
  const context = offline();
  const module = instantiate(grundtonSequencer, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));

  // An outside clock, on for the first half of each fifth of a second.
  const buffer = new AudioBuffer({ length: SAMPLE_RATE, sampleRate: SAMPLE_RATE });
  buffer.copyToChannel(
    Float32Array.from({ length: SAMPLE_RATE }, (_, at) => ((at / SAMPLE_RATE) % 0.2 < 0.1 ? 1 : 0)),
    0,
  );
  const inlet = module.inlet('clock');
  inlet.occupy();
  const source = new AudioBufferSourceNode(context, { buffer });
  source.connect(inlet.node);
  source.start();

  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return times.map((time) => Math.round(samples[Math.round(time * SAMPLE_RATE)]! * 100) / 100);
};

// A moment into each of the first five steps.
const early = [0.05, 0.25, 0.45, 0.65, 0.85];

test('gives the note of each step in turn, 1 per octave', async () => {
  expect(await play('cv', {}, early)).toEqual([0, 0.25, 0.58, 0.83, 1]);
});

test('goes back to the first step after as many as it is set to', async () => {
  expect(await play('cv', { length: 2 }, early)).toEqual([0, 0.25, 0, 0.25, 0]);
});

test('leaves out the gate of a step that rests', async () => {
  expect(await play('gate', { on2: 0 }, early)).toEqual([1, 0, 1, 1, 1]);
});

test('keeps its own time at Tempo with nothing at Clock', async () => {
  const context = offline();
  const module = instantiate(grundtonSequencer, context);
  // Five steps a second: 75 beats a minute, four steps to a beat.
  module.set('tempo', 75);
  module.connect('cv', context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  expect(early.map((time) => Math.round(samples[time * SAMPLE_RATE]! * 100) / 100)).toEqual([
    0, 0.25, 0.58, 0.83, 1,
  ]);
});

/** How lit the two overtone lamps are part way into one of the steps. */
const lamps = async (step: number) => {
  // Five steps a second, listened to a moment into the one asked for.
  const context = new OfflineAudioContext(
    2,
    Math.round(SAMPLE_RATE * (0.2 * step - 0.12)),
    SAMPLE_RATE,
  );
  const module = instantiate(grundtonSequencer, context);
  module.set('tempo', 75);
  module.connect('gate', context.destination);
  await module.ready;
  await context.startRendering();

  return ['lamp_left', 'lamp_right'].map((lamp) => Number(module.level(lamp).toFixed(2)));
};

test('moves the light of its overtones from left to right over the steps', async () => {
  expect(await lamps(1)).toEqual([1, 0]);
  expect(await lamps(2)).toEqual([0.86, 0.14]);
  expect(await lamps(5)).toEqual([0.43, 0.57]);
  expect(await lamps(8)).toEqual([0, 1]);
});
