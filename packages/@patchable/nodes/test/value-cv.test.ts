import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { manifests } from '../src/registry.manifest.js';
import { offline } from './fixtures/offline.js';

const constant = (context: BaseAudioContext, offset: number) => {
  const source = new ConstantSourceNode(context, { offset });
  source.start();

  return source;
};

/** Blends from nothing to 1, with the mix set and a signal added to it. */
const mixed = async (mix: number, added: number) => {
  const context = offline();
  const node = factories.crossfade(context, { mix });
  node.inputs['b']!.connect!(constant(context, 1));
  node.inputs['mix']!.connect!(constant(context, added));
  node.outputs['out']!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0).at(-1);
};

test('adds a signal to a value, and holds the sum to what the value may be', async () => {
  expect(await mixed(0.25, 0.5)).toBeCloseTo(0.75);
  expect(await mixed(0.75, 2)).toBe(1);
  expect(await mixed(0.25, -2)).toBe(0);
});

/** How much of a steady input comes straight through a room. */
const dry = async (mix: number, added: number) => {
  const context = offline();
  const node = factories.reverb(context, { mix });
  node.inputs['in']!.connect!(constant(context, 1));
  node.inputs['mix']!.connect!(constant(context, added));
  node.outputs['out']!.connect(context.destination);

  // The room has not answered yet at the first sample.
  return (await context.startRendering()).getChannelData(0)[0];
};

test('takes a signal into how wet a room is, from none to all', async () => {
  expect(await dry(0, 0)).toBeCloseTo(1);
  expect(await dry(0.25, 0.25)).toBeCloseTo(0.5);
});

// A knob and a cable into the same input add up. What builds or configures a node,
// rather than playing it, is set and not signalled.
const SET_ONLY = [
  'chooser.banks',
  'chooser.count',
  'midi.ccNumber',
  'reverb.decay',
  'supply.capacity',
  'supply.headers',
];

test('takes CV on every value but the few that are only set', () => {
  const without = Object.values(manifests).flatMap(({ type, inputs }) =>
    Object.entries(inputs).flatMap(([port, input]) =>
      input.type === 'value' && !('cv' in input && input.cv) ? [`${type}.${port}`] : [],
    ),
  );

  expect(without.toSorted()).toEqual(SET_ONLY);
});

test('adds a signal to a value of the code, and to a time of an envelope', async () => {
  const context = offline();
  const code = factories.firmware(context, { p1: 0.25 }, 'return p[0];');
  code.inputs['p1']!.connect!(constant(context, 2));
  code.outputs['out1']!.connect(context.destination);
  await code.ready;

  expect((await context.startRendering()).getChannelData(0).at(-1)).toBeCloseTo(2.25);

  const shaped = offline(0.5);
  const envelope = factories.envelope(shaped, { attack: 0.001, decay: 0.001, sustain: 0.25 });
  envelope.inputs['gate']!.connect!(constant(shaped, 1));
  envelope.inputs['sustain']!.connect!(constant(shaped, 0.5));
  envelope.outputs['out']!.connect(shaped.destination);
  await envelope.ready;

  expect((await shaped.startRendering()).getChannelData(0).at(-1)).toBeCloseTo(0.75, 1);
});
