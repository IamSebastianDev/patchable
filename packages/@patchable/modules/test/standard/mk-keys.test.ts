import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mkKeys } from '../../src/standard/mk-keys.js';

const RATE = 48_000;

type Options = {
  readonly pressed: readonly string[];
  readonly out?: 'pitch' | 'gate';
  readonly octave?: number;
};

/** What comes out a while after keys are pressed, in turn. */
const played = async ({ pressed, out = 'pitch', octave = 0 }: Options) => {
  const context = new OfflineAudioContext(1, RATE / 10, RATE);
  const module = instantiate(mkKeys, context);
  module.set('octave', octave);
  pressed.forEach((key) => module.set(key, 1));
  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Math.round(samples.at(-1)! * 1000) / 1000;
};

test('plays 1 per octave from C, moved by the octave knob', async () => {
  expect(await played({ pressed: ['key1'] })).toBe(0);
  expect(await played({ pressed: ['key8'] })).toBe(0.583);
  expect(await played({ pressed: ['key13'], octave: -2 })).toBe(-1);
});

test('has its gate up only while a key is down', async () => {
  expect(await played({ pressed: [], out: 'gate' })).toBe(0);
  expect(await played({ pressed: ['key3'], out: 'gate' })).toBe(1);
});
