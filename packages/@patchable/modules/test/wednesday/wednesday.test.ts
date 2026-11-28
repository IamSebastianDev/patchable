import { manifests } from '@patchable/nodes';
import { instantiate } from '@patchable/runtime';
import { createValidator } from '@patchable/spec';
import { expect, test } from 'vitest';
import { wednesday } from '../../src/wednesday/wednesday.js';
import { SAMPLE_RATE } from '../fixtures/offline.js';

type Set = (module: ReturnType<typeof instantiate>) => void;

/** Twice round a loop of eight steps, at four steps a second. */
const SECONDS = 4;

/** What comes out of a jack in the middle of the first half of each step. */
const play = async (jack: 'note' | 'gate' | 'start', set?: Set) => {
  const context = new OfflineAudioContext(1, SAMPLE_RATE * SECONDS, SAMPLE_RATE);
  const module = instantiate(wednesday, context);
  module.connect(jack, context.destination);
  await module.ready;
  module.set('tempo', 60);
  module.set('loop', 8);
  module.set('slide', 0);
  set?.(module);

  const samples = (await context.startRendering()).getChannelData(0);

  return Array.from({ length: 16 }, (_, step) => {
    const value = samples[Math.round((step * 0.25 + 0.1) * SAMPLE_RATE)]!;
    return Math.round(value * 12);
  });
};

const all: Set = (module) => module.set('density', 1);
const none: Set = (module) => module.set('density', 0);
const other: Set = (module) => module.set('x', 0.8);

test('is a valid module', () => {
  expect(createValidator(manifests)(wednesday).issues).toEqual([]);
});

test('plays a loop that comes round the same, and the same the next time', async () => {
  const first = await play('note');

  expect(first.slice(8)).toEqual(first.slice(0, 8));
  expect(await play('note')).toEqual(first);
  expect(new globalThis.Set(first).size).toBeGreaterThan(1);
});

test('plays another melody where X stands elsewhere', async () => {
  expect(await play('note', other)).not.toEqual(await play('note'));
});

test.each([0, 1, 2, 3, 4, 5, 6, 7])('makes a melody in way %d', async (way) => {
  const notes = await play('note', (module) => module.set('algo', way));

  expect(notes.every((note) => note >= 0 && note <= 48)).toBe(true);
  expect(new globalThis.Set(notes).size).toBeGreaterThan(1);
});

/** How many steps open the gate. */
const sounding = async (set: Set) => (await play('gate', set)).filter((value) => value > 0).length;

test('sounds all of its steps, or none, as ! says', async () => {
  expect([await sounding(all), await sounding(none)]).toEqual([16, 0]);
});

test('says where the loop starts', async () => {
  const starts = await play('start');

  expect(starts.flatMap((value, step) => (value > 0 ? [step] : []))).toEqual([0, 8]);
});

test('changes nothing in the middle of a note while a knob is turned', async () => {
  const context = new OfflineAudioContext(1, SAMPLE_RATE, SAMPLE_RATE);
  const module = instantiate(wednesday, context);
  module.connect('note', context.destination);
  await module.ready;
  module.set('tempo', 60);
  module.set('slide', 0);
  // Turned part of the way through the second step, which starts at a quarter.
  const turned = context.suspend(0.35).then(() => {
    module.set('x', 0.9);
    module.set('range', 3);
    return context.resume();
  });
  const rendered = context.startRendering();
  await turned;
  const samples = (await rendered).getChannelData(0);

  const during = samples.slice(Math.round(0.3 * SAMPLE_RATE), Math.round(0.49 * SAMPLE_RATE));
  expect(new globalThis.Set(during).size).toBe(1);
});
