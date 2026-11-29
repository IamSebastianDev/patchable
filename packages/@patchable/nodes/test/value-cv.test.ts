import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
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
