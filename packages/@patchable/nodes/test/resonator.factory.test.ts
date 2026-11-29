import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

type Played = {
  readonly params?: Readonly<Record<string, number>>;
  /** What jumps from 0 to a level a tenth of a second in. */
  readonly jumps?: Readonly<Record<string, number>>;
};

/** A second of the odd output. */
const play = async ({ params, jumps = { strum: 1 } }: Played = {}) => {
  const context = offline(1);
  const node = factories.resonator(context, params);
  Object.entries(jumps).forEach(([port, level]) => {
    const source = new ConstantSourceNode(context, { offset: 0 });
    source.offset.setValueAtTime(level, 0.1);
    node.inputs[port]!.connect!(source);
    source.start();
  });
  node.outputs['odd']!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0);
};

const loudest = (samples: Float32Array, from = 0, to = 1) =>
  samples
    .subarray(from * SAMPLE_RATE, to * SAMPLE_RATE)
    .reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

test.each([0, 1, 2])('is silent until plucked, rings and dies away as model %i', async (model) => {
  const samples = await play({ params: { model, damping: 0.4 } });

  expect(loudest(samples, 0, 0.099)).toBe(0);
  expect(loudest(samples, 0.1, 0.2)).toBeGreaterThan(0.05);
  expect(loudest(samples, 0.9)).toBeLessThan(loudest(samples, 0.1, 0.2) / 3);
  expect(samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 1)).toBe(true);
});

test('is plucked by a jump of its pitch as well', async () => {
  expect(loudest(await play({ jumps: { pitch: 1 } }), 0.1, 0.2)).toBeGreaterThan(0.05);
});

test('rings from what comes in, without being plucked', async () => {
  expect(loudest(await play({ jumps: { in: 1 } }), 0.1, 0.2)).toBeGreaterThan(0.01);
});

test.each([0, 1, 2])('stays within bounds turned all up with four voices, as %i', async (model) => {
  const params = { model, voices: 2, damping: 1, brightness: 1, structure: 1, tune: 36 };
  const samples = await play({ params, jumps: { strum: 1, in: 1 } });

  expect(samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 1)).toBe(true);
});
