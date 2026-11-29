import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import type { NodeInstance } from '../src/instance/node-instance.factory.js';
import { offline } from './fixtures/offline.js';

/** Where a node ends up with a steady value at its input. */
const settled = async (make: (context: BaseAudioContext) => NodeInstance, value: number) => {
  const context = offline();
  const node = make(context);
  const source = new ConstantSourceNode(context, { offset: value });
  source.start();
  node.inputs['in']!.connect!(source);
  node.outputs['out']!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0).at(-1)!;
};

const shaped = (spread: number, u: number, bias = 0.5) =>
  settled((context) => factories.distribution(context, { spread, bias, range: 1 }), u);

test('goes from one value, to a bell, to even, to the two ends', async () => {
  expect(await shaped(0, 0.9)).toBeCloseTo(2.5);
  expect(Math.abs((await shaped(0.5, 0.9)) - 2.5)).toBeLessThan(1.5);
  expect(await shaped(2 / 3, 0.9)).toBeCloseTo(4.5, 1);
  expect(await shaped(1, 0.9)).toBeCloseTo(5);
  expect(await shaped(1, 0.1)).toBeCloseTo(0);
});

test('leans where Bias says', async () => {
  expect(await shaped(0.5, 0.5, 0.9)).toBeGreaterThan(4);
});

const stepped = (steps: number, volts: number) =>
  settled((context) => factories.terrace(context, { steps, scale: 0 }), volts);

test('snaps to the scale, and thins it to the root', async () => {
  // A major third above, then only roots.
  expect(await stepped(0.6, 4.3 / 12)).toBeCloseTo(4 / 12);
  expect(await stepped(1, 4.3 / 12)).toBeCloseTo(0);
  expect(await stepped(0.5, 4.3 / 12)).toBeCloseTo(4.3 / 12);
});
