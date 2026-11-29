import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

const STEP = 0.02;

/** The first value at each of `steps` clocks. */
const run = async (params: Readonly<Record<string, number>>, steps = 12) => {
  const context = offline(steps * STEP);
  const node = factories.chance(context, params);
  const clock = new ConstantSourceNode(context, { offset: 0 });
  for (let at = 0; at < steps; at += 1) {
    clock.offset.setValueAtTime(1, at * STEP);
    clock.offset.setValueAtTime(0, at * STEP + STEP / 2);
  }
  node.inputs['clock']!.connect!(clock);
  clock.start();
  node.outputs['a']!.connect(context.destination);
  await node.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Array.from(
    { length: steps },
    (_, at) => samples[Math.round((at + 0.75) * STEP * SAMPLE_RATE)]!,
  );
};

test('is new at every step with Repeat down', async () => {
  const values = await run({ length: 4, repeat: 0 });

  expect(new Set(values).size).toBe(12);
  expect(values.every((value) => value >= 0 && value <= 1)).toBe(true);
});

test('comes round the same with Repeat up', async () => {
  const values = await run({ length: 4, repeat: 1 });

  expect(values.slice(4, 8)).toEqual(values.slice(0, 4));
  expect(values.slice(8)).toEqual(values.slice(0, 4));
  expect(new Set(values).size).toBe(4);
});
