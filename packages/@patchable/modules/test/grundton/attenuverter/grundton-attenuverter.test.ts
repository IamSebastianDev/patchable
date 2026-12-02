import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonAttenuverter } from '../../../src/grundton/attenuverter/grundton-attenuverter.js';
import { offline, SAMPLE_RATE } from '../../fixtures/offline.js';

/** Where an output ends up with half a volt into its channel. */
const scaled = async (side: 'a' | 'b', amount: number) => {
  const context = offline();
  const module = instantiate(grundtonAttenuverter, context);
  const inlet = module.inlet(`${side}_in`);
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.connect(inlet.node);
  source.start();
  module.set(`${side}_amount`, amount);
  module.connect(`${side}_out`, context.destination);
  await module.ready;
  const rendered = await context.startRendering();

  return Number(rendered.getChannelData(0)[SAMPLE_RATE - 1]!.toFixed(3));
};

test.each(['a', 'b'] as const)('scales channel %s, and turns it over below zero', async (side) => {
  expect(await scaled(side, 1)).toBe(0.5);
  expect(await scaled(side, 0.5)).toBe(0.25);
  expect(await scaled(side, -1)).toBe(-0.5);
});
