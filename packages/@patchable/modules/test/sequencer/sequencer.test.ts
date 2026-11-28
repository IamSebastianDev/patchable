import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { sequencer } from '../../src/sequencer/sequencer.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

/** The sequencer with a clock of its own, four to the second. */
const clocked: ModuleSpec = {
  ...sequencer,
  nodes: [
    ...sequencer.nodes,
    { id: 'tick', type: 'oscillator', params: { type: 'square', frequency: 4 } },
  ],
  wires: [...sequencer.wires, ['tick.out', 'seq.clock']],
};

/** The pitch in semitones in the middle of each quarter of a second. */
const play = async (set: (module: ReturnType<typeof instantiate>) => void) => {
  const context = offline();
  const module = instantiate(clocked, context);
  module.connect('cv', context.destination);
  await module.ready;
  set(module);

  const samples = (await context.startRendering()).getChannelData(0);

  return [0.06, 0.31, 0.56, 0.81].map((at) =>
    Math.round(samples[Math.round(at * SAMPLE_RATE)]! * 12),
  );
};

test('plays a step to each clock, from the first', async () => {
  expect(await play(() => undefined)).toEqual([0, 3, 7, 12]);
});

test('comes round after as many steps as it is set to, snapped to semitones', async () => {
  const notes = await play((module) => {
    module.set('length', 2);
    module.set('step2', 4.7);
  });

  expect(notes).toEqual([0, 5, 0, 5]);
});
