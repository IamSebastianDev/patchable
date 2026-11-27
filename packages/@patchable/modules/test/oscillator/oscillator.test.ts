import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { oscillator } from '../../src/oscillator/oscillator.js';
import { listen } from '../fixtures/listen.js';
import { offline } from '../fixtures/offline.js';

test.each([
  ['its default', undefined, 440],
  ['the knob', 100, 100],
  ['the knob, within its range', 9000, 2000],
])('is tuned by %s', async (_, turn, hertz) => {
  const context = offline();
  const module = instantiate(oscillator, context);
  module.connect('out', context.destination);

  if (turn !== undefined) module.set('tune', turn);

  expect(await listen(context)).toMatchObject([{ hertz }, { hertz }]);
});
