import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { swell } from '../../../src/organic-ambiance/swell/swell.js';

const RATE = 48_000;

const heard = async (out: string) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const module = instantiate(swell, context);
  module.set('rate', 2);
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0);
};

test('gives one sine in quarter turns', async () => {
  const [first, second, third] = await Promise.all(['out1', 'out2', 'out3'].map(heard));
  // An eighth of a second is a quarter of a turn at 2 Hz.
  const quarter = RATE / 8;

  expect(Math.max(...first!)).toBeCloseTo(1, 2);
  expect(second![RATE / 2]).toBeCloseTo(first![RATE / 2 - quarter]!, 2);
  expect(third![RATE / 2 + quarter]).toBeCloseTo(-first![RATE / 2 + quarter]!, 2);
});
