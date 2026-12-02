import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { ioCode } from '../../../src/io-systems/code/io-code.js';
import { offline } from '../../fixtures/offline.js';

/** The loudest the first output gets, struck or left alone. */
const peak = async (strike: boolean) => {
  const context = offline();
  const module = instantiate(ioCode, context);
  module.connect('out1', context.destination);
  if (strike) module.set('hit', 1);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Math.max(...samples.map(Math.abs));
};

test('is quiet until struck, and then sounds', async () => {
  expect(await peak(false)).toBe(0);
  expect(await peak(true)).toBeGreaterThan(0.3);
});
