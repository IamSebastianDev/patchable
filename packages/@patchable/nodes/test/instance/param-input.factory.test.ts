import { expect, test } from 'vitest';
import { factories } from '../../src/registry.factory.js';
import { offline } from '../fixtures/offline.js';
import { render } from '../fixtures/render.js';

test('glides to a value instead of jumping', async () => {
  const context = offline(0.2);
  const { inputs, outputs } = factories.constantSource(context, { offset: 0 });

  inputs['offset']?.glide?.(1, 0);
  outputs['out']?.connect(context.destination);
  const samples = await render(context);

  expect(samples[1]).toBeLessThan(0.1);
  expect(samples.at(-1)).toBeCloseTo(1);
});
