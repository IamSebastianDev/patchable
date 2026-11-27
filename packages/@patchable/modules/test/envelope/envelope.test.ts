import { instantiate, patch } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { envelope } from '../../src/envelope/envelope.js';
import { oscillator } from '../../src/oscillator/oscillator.js';
import { vca } from '../../src/vca/vca.js';
import { listen } from '../fixtures/listen.js';
import { offline } from '../fixtures/offline.js';

/** An oscillator through the VCA, which the envelope opens. */
const voice = async () => {
  const context = offline();
  const source = instantiate(oscillator, context);
  const shape = instantiate(envelope, context);
  const amp = instantiate(vca, context);
  await shape.ready;

  patch({ from: { module: source, jack: 'out' }, to: { module: amp, jack: 'in' } });
  patch({ from: { module: shape, jack: 'out' }, to: { module: amp, jack: 'cv' } });
  amp.connect('out', context.destination);

  return { context, shape };
};

test('is silent until it is played', async () => {
  const { context } = await voice();

  expect(await listen(context)).toMatchObject([{ peak: 0 }, { peak: 0 }]);
});

test('sounds while its button is down', async () => {
  const { context, shape } = await voice();

  shape.set('play', 1);

  expect((await listen(context))[0]!.peak).toBeGreaterThan(0.9);
});
