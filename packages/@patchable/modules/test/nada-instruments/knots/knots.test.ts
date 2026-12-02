import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { knots } from '../../../src/nada-instruments/knots/knots.js';

const RATE = 48_000;

/** Where an output ends up with 0.3 steady into each of some inputs. */
const settled = async (inputs: readonly string[], out: string) => {
  const context = new OfflineAudioContext(1, RATE / 10, RATE);
  const module = instantiate(knots, context);
  inputs.forEach((jack) => {
    const inlet = module.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset: 0.3 });
    source.connect(inlet.node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0).at(-1);
};

test('copies, adds and averages', async () => {
  expect(await settled(['one'], 'copy3')).toBeCloseTo(0.3);
  expect(await settled(['add1', 'add2'], 'sum2')).toBeCloseTo(0.6);
  expect(await settled(['mean1', 'mean2'], 'mean')).toBeCloseTo(0.2);
});
