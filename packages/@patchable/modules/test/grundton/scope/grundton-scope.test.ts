import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonScope } from '../../../src/grundton/scope/grundton-scope.js';
import { offline, SAMPLE_RATE } from '../../fixtures/offline.js';

/** What comes out of a thru with half a volt into its channel, the scale turned up. */
const passed = async (channel: 'a' | 'b') => {
  const context = offline();
  const scope = instantiate(grundtonScope, context);
  scope.set(`${channel}_scale`, 10);

  const inlet = scope.inlet(`${channel}_in`);
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.connect(inlet.node);
  source.start();

  scope.connect(`${channel}_thru`, context.destination);
  await scope.ready;

  return (await context.startRendering()).getChannelData(0)[SAMPLE_RATE / 2];
};

// The scale changes only what is drawn.
test.each(['a', 'b'] as const)('passes %s through unchanged', async (channel) => {
  expect(await passed(channel)).toBe(0.5);
});
