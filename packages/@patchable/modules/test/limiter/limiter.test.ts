import { instantiate, patch } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { limiter } from '../../src/limiter/limiter.js';
import { oscillator } from '../../src/oscillator/oscillator.js';
import { listen } from '../fixtures/listen.js';
import { offline } from '../fixtures/offline.js';

test('turns a full scale oscillator down', async () => {
  const context = offline();
  const source = instantiate(oscillator, context);
  const limit = instantiate(limiter, context);
  patch({ from: { module: source, jack: 'out' }, to: { module: limit, jack: 'in' } });
  limit.connect('out', context.destination);

  const [left] = await listen(context);

  expect(left!.peak).toBeGreaterThan(0.1);
  expect(left!.peak).toBeLessThan(0.8);
});
