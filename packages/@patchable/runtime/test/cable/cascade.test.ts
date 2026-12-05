import { expect, test } from 'vitest';
import { patch } from '../../src/cable/patch.js';
import { instantiate } from '../../src/module/instantiate.js';
import { cascade } from '../fixtures/cascade.js';
import { offline } from '../fixtures/offline.js';
import { stereo } from '../fixtures/stereo.js';

/** The rack's cable API breaks normals; probes and internal LED wires do not. */
const mixer = () => {
  const context = offline();
  const module = instantiate(cascade, context);
  const receiver = instantiate(stereo, context);
  module.connect('third', context.destination);
  const take = (jack: string, input = 'left') =>
    patch({ from: { module, jack }, to: { module: receiver, jack: input } });
  const heard = async () => {
    const sample = (await context.startRendering()).getChannelData(0).at(-1);
    module.dispose();
    receiver.dispose();
    return sample;
  };
  return { module, take, heard };
};

test('sums unused outputs through a chain, including while a jack is probed', async () => {
  const { module, heard } = mixer();
  const probe = module.tap('first');
  expect(await heard()).toBe(0.875);
  probe?.dispose();
});

test.each([
  ['first', 0.75],
  ['second', 0.5],
] as const)('breaks the normal when %s is patched', async (jack, expected) => {
  const { take, heard } = mixer();
  take(jack);
  expect(await heard()).toBe(expected);
});

test('restores a normal only after the last cable is removed', async () => {
  const { take, heard } = mixer();
  const first = take('first');
  take('first', 'right');
  first();
  first();
  expect(await heard()).toBe(0.75);

  const restored = mixer();
  const pull = restored.take('first');
  const last = restored.take('first', 'right');
  pull();
  last();
  last();
  expect(await restored.heard()).toBe(0.875);
});
