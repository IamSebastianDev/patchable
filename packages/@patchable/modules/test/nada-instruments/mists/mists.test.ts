import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mists } from '../../../src/nada-instruments/mists/mists.js';

const RATE = 48_000;

/** Where an output ends up with a steady 0.5 into channel 1. */
const settled = async (out: string, amount: number) => {
  const context = new OfflineAudioContext(1, RATE / 10, RATE);
  const module = instantiate(mists, context);
  module.set('amount1', amount);
  const inlet = module.inlet('in1');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.connect(inlet.node);
  source.start();
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0).at(-1);
};

test('amplifies as far as its gain says, and carries it to the mix as well', async () => {
  expect(await settled('out1', 1)).toBeCloseTo(0.5);
  expect(await settled('out1', 0)).toBe(0);
  expect(await settled('out4', 0.5)).toBeCloseTo(0.25);
});
