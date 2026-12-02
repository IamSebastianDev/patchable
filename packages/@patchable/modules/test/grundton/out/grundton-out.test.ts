import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonOut } from '../../../src/grundton/out/grundton-out.js';
import { listen } from '../../fixtures/listen.js';
import { offline } from '../../fixtures/offline.js';

/** A low tone for the left jack and a high one for the right. */
const tones = { in_l: 220, in_r: 880 };

/** What each side hears with tones in some of the jacks, panned somewhere. */
const heard = async (jacks: readonly (keyof typeof tones)[], pan = 0) => {
  const context = offline();
  const speakers = instantiate(grundtonOut, context);
  jacks.forEach((jack) => {
    const inlet = speakers.inlet(jack);
    inlet.occupy();
    const source = new OscillatorNode(context, { frequency: tones[jack] });
    source.connect(inlet.node);
    source.start();
  });
  speakers.set('pan', pan);
  await speakers.ready;

  return listen(context, 0.5);
};

test('plays what is only at Left on both sides', async () => {
  const [left, right] = await heard(['in_l']);

  expect(right).toEqual(left);
  expect(left!.peak).toBeGreaterThan(0);
});

test('keeps each side to itself in the middle', async () => {
  const [left, right] = await heard(['in_l', 'in_r']);

  expect([left!.hertz, right!.hertz]).toEqual([220, 870]);
});

test('empties the other side when panned all the way', async () => {
  const [, right] = await heard(['in_l', 'in_r'], -1);
  const [left] = await heard(['in_l', 'in_r'], 1);

  expect([left!.peak, right!.peak]).toEqual([0, 0]);
});
