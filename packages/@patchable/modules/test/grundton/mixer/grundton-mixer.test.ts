import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonMixer } from '../../../src/grundton/mixer/grundton-mixer.js';
import { offline, SAMPLE_RATE } from '../../fixtures/offline.js';

/** Where the mix of 0.2 into channel 1 and 0.4 into channel 4 ends up. */
const mixed = async (settings: Readonly<Record<string, number>>) => {
  const context = offline();
  const mixer = instantiate(grundtonMixer, context);
  Object.entries({ in1: 0.2, in4: 0.4 }).forEach(([jack, offset]) => {
    const inlet = mixer.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  Object.entries(settings).forEach(([knob, value]) => mixer.set(knob, value));
  mixer.connect('out', context.destination);
  await mixer.ready;
  const rendered = await context.startRendering();

  return Number(rendered.getChannelData(0)[SAMPLE_RATE - 1]!.toFixed(3));
};

test('adds its channels, each at its level, under the main one', async () => {
  expect(await mixed({ level1: 1, level4: 0.5, main: 1 })).toBe(0.4);
  expect(await mixed({ level1: 1, level4: 0.5, main: 0.5 })).toBe(0.2);
});
