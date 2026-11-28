import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mkSeq } from '../../src/standard/mk-seq.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

/** A second of one of its outputs, read at the times asked. */
const play = async (out: string, set: Record<string, number>, times: readonly number[]) => {
  const context = offline();
  const module = instantiate(mkSeq, context);
  // Five steps a second: 75 beats a minute, four steps to a beat.
  Object.entries({ tempo: 75, ...set }).forEach(([control, value]) => module.set(control, value));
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
