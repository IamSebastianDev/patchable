import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonNoise } from '../../../src/grundton/noise/grundton-noise.js';
import { listen } from '../../fixtures/listen.js';
import { offline } from '../../fixtures/offline.js';

test.each(['white', 'pink', 'mixed'])('makes noise at its %s output', async (out) => {
  const context = offline();
  const module = instantiate(grundtonNoise, context);
  module.connect(out, context.destination);
  await module.ready;

  expect((await listen(context))[0]!.peak).toBeGreaterThan(0.2);
});
