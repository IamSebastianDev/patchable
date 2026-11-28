import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { sequencer } from '../../src/sequencer/sequencer.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

/** The sequencer with a clock of its own patched in, four to the second. */
const clocked: ModuleSpec = {
  ...sequencer,
  nodes: [
    ...sequencer.nodes,
    { id: 'tick', type: 'oscillator', params: { type: 'square', frequency: 4 } },
  ],
  wires: [...sequencer.wires, ['tick.out', 'seq.clock']],
};

type Set = (module: ReturnType<typeof instantiate>) => void;
type Playing = {
  readonly spec: ModuleSpec;
  readonly jack: 'cv' | 'gate';
  readonly set?: Set;
};

/** What comes out of a jack early in each quarter of a second. */
const play = async ({ spec, jack, set }: Playing) => {
  const context = offline();
  const module = instantiate(spec, context);
  module.connect(jack, context.destination);
  await module.ready;
  set?.(module);

  const samples = (await context.startRendering()).getChannelData(0);
  const scale = jack === 'cv' ? 12 : 1;

  return [0.06, 0.31, 0.56, 0.81].map((at) =>
    Math.round(samples[Math.round(at * SAMPLE_RATE)]! * scale),
  );
};

const shorten: Set = (module) => module.set('length', 2);
const toE: Set = (module) => module.set('step2', 4);
const stop: Set = (module) => module.set('run', 0);

test('plays a step to each clock patched in, from the first', async () => {
  expect(await play({ spec: clocked, jack: 'cv' })).toEqual([0, 12, 7, 10]);
});

test('keeps its own time at the tempo, four steps to a beat', async () => {
  const notes = await play({
    spec: sequencer,
    jack: 'cv',
    set: (module) => module.set('tempo', 60),
  });

  expect(notes).toEqual([0, 12, 7, 10]);
});

test('comes round after as many steps as it is set to', async () => {
  expect(await play({ spec: clocked, jack: 'cv', set: shorten })).toEqual([0, 12, 0, 12]);
});

test('snaps a step down into its scale', async () => {
  // An E is not in C minor, so it plays the note below that is.
  expect((await play({ spec: clocked, jack: 'cv', set: toE }))[1]).toBe(3);
});

test('rests on a step whose pad is off, and stops while not running', async () => {
  expect(await play({ spec: clocked, jack: 'gate' })).toEqual([1, 1, 0, 1]);

  expect(await play({ spec: clocked, jack: 'gate', set: stop })).toEqual([0, 0, 0, 0]);
});
