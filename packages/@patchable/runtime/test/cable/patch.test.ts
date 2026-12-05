import { expect, test } from 'vitest';
import { patch } from '../../src/cable/patch.js';
import { instantiate } from '../../src/module/instantiate.js';
import { offline } from '../fixtures/offline.js';
import { source } from '../fixtures/source.js';
import { stereo } from '../fixtures/stereo.js';

/** Real modules joined by the same cable API the rack uses. */
const wired = () => {
  const context = offline(2);
  const left = instantiate(source, context);
  const right = instantiate(source, context);
  right.set('level', 0.25);
  const receiver = instantiate(stereo, context);
  patch({ from: { module: left, jack: 'out' }, to: { module: receiver, jack: 'left' } });
  receiver.connect('out', context.destination);

  const plugRight = (jack = 'out') =>
    patch({ from: { module: right, jack }, to: { module: receiver, jack: 'right' } });
  const heard = async () => {
    const buffer = await context.startRendering();
    [left, right, receiver].forEach((module) => module.dispose());

    return [0, 1].map((channel) => buffer.getChannelData(channel).at(-1));
  };

  return { plugRight, heard };
};

test.each([
  ['normalled', 0.5],
  ['patched', 0.25],
  ['unplugged', 0.5],
] as const)('routes an input that is %s', async (state, expected) => {
  const { plugRight, heard } = wired();
  const states = {
    normalled: () => undefined,
    patched: plugRight,
    unplugged: () => {
      const pull = plugRight();
      pull();
      pull();
    },
  };
  states[state]();

  expect(await heard()).toEqual([0.5, expected]);
});

test('refuses a second cable without disturbing the one already connected', async () => {
  const { plugRight, heard } = wired();
  plugRight();

  expect(() => plugRight()).toThrow('already patched');
  expect(await heard()).toEqual([0.5, 0.25]);
});

test('restores the normal and releases an input when a cable cannot be connected', async () => {
  const failed = wired();

  expect(() => failed.plugRight('missing')).toThrow('missing');
  expect(await failed.heard()).toEqual([0.5, 0.5]);

  const retried = wired();
  expect(() => retried.plugRight('missing')).toThrow('missing');
  retried.plugRight();

  expect(await retried.heard()).toEqual([0.5, 0.25]);
});
