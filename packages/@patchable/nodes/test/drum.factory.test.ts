import { expect, test } from 'vitest';
import { drum } from '../src/drum/drum.manifest.js';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

type Struck = {
  readonly params?: Readonly<Record<string, number | string>>;
  /** Whether it is hit at all. */
  readonly hit?: boolean;
};

/** Half a second of a drum struck once at the start. */
const strike = async ({ params, hit = true }: Struck = {}) => {
  const context = offline(0.5);
  const node = factories.drum(context, params);
  const gate = new ConstantSourceNode(context, { offset: Number(hit) });
  node.inputs['trigger']!.connect!(gate);
  gate.start();
  node.outputs['out']!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0);
};

/** The loudest between two moments, in seconds. */
const loudest = (samples: Float32Array, from = 0, to = 0.5) =>
  samples
    .subarray(from * SAMPLE_RATE, to * SAMPLE_RATE)
    .reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

test.each(drum.inputs.sound.options)('strikes a %s that dies away', async (sound) => {
  const samples = await strike({ params: { sound, decay: 0.5 } });

  expect(loudest(samples, 0, 0.05)).toBeGreaterThan(0.2);
  expect(loudest(samples)).toBeLessThanOrEqual(1);
  expect(loudest(samples, 0.45)).toBeLessThan(0.1);
});

test('is silent until it is struck', async () => {
  expect(loudest(await strike({ hit: false }))).toBe(0);
});

test('lasts longer with more decay, and swells with attack', async () => {
  const short = await strike({ params: { decay: 0.2 } });
  const long = await strike({ params: { decay: 4 } });
  const slow = await strike({ params: { attack: 0.3 } });

  expect(loudest(long, 0.3, 0.35)).toBeGreaterThan(loudest(short, 0.3, 0.35) + 0.2);
  expect(loudest(slow, 0, 0.03)).toBeLessThan(0.15);
});
