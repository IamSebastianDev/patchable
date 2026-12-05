import { expect, test } from 'vitest';
import { patch } from '../../src/cable/patch.js';
import { instantiate } from '../../src/module/instantiate.js';
import { multiple } from '../fixtures/multiple.js';
import { offline } from '../fixtures/offline.js';
import { source } from '../fixtures/source.js';

/** Read all six copies through real cables and Web Audio, including cable removal. */
const wired = () => {
  const context = offline(6);
  const module = instantiate(multiple, context);
  const sources = [0.125, 0.25, 0.5, 0].map((level) => {
    const unit = instantiate(source, context);
    unit.set('level', level);
    return unit;
  });
  const merger = new ChannelMergerNode(context, { numberOfInputs: 6 });
  ['a', 'b', 'c', 'd', 'e', 'f'].forEach((jack, index) => {
    const lane = new GainNode(context);
    module.connect(jack, lane);
    lane.connect(merger, 0, index);
  });
  merger.connect(context.destination);
  const plug = (jack: string, index: number) =>
    patch({ from: { module: sources[index]!, jack: 'out' }, to: { module, jack } });
  plug('first', 0);
  const heard = async () => {
    const buffer = await context.startRendering();
    [module, ...sources].forEach((unit) => unit.dispose());
    return Array.from({ length: 6 }, (_, index) => buffer.getChannelData(index).at(-1));
  };
  return { plug, heard };
};

test.each([
  ['joined', [], [0.125, 0.125, 0.125]],
  ['split at the middle', ['second'], [0.125, 0.25, 0.25]],
  ['split at the bottom', ['third'], [0.125, 0.125, 0.5]],
  ['three independent groups', ['second', 'third'], [0.125, 0.25, 0.5]],
] as const)('routes a passive multiple %s', async (_, jacks, expected) => {
  const { plug, heard } = wired();
  jacks.forEach((jack) => plug(jack, jack === 'second' ? 1 : 2));
  expect(await heard()).toEqual(expected.flatMap((level) => [level, level]));
});

test('a silent cable splits the chain and removing it restores the downstream groups', async () => {
  const silent = wired();
  silent.plug('second', 3);
  expect(await silent.heard()).toEqual([0.125, 0.125, 0, 0, 0, 0]);

  const restored = wired();
  const pull = restored.plug('second', 3);
  pull();
  pull();
  expect(await restored.heard()).toEqual([0.125, 0.125, 0.125, 0.125, 0.125, 0.125]);
});

test('removing the bottom cable restores its current upstream signal', async () => {
  const { plug, heard } = wired();
  plug('second', 1);
  const pull = plug('third', 2);
  pull();
  expect(await heard()).toEqual([0.125, 0.125, 0.25, 0.25, 0.25, 0.25]);
});
