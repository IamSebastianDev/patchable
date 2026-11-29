import { expect, test } from 'vitest';
import { macro } from '../src/macro/macro.manifest.js';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

type Played = {
  readonly params?: Readonly<Record<string, number | string>>;
  /** What stands at each input throughout. */
  readonly held?: Readonly<Record<string, number>>;
};

/** Half a second of the voice. */
const play = async ({ params, held = { drone: 1 } }: Played = {}) => {
  const context = offline(0.5);
  const node = factories.macro(context, params);
  Object.entries(held).forEach(([port, offset]) => {
    const source = new ConstantSourceNode(context, { offset });
    node.inputs[port]!.connect!(source);
    source.start();
  });
  node.outputs['out']!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0);
};

const loudest = (samples: Float32Array, from = 0, to = 0.5) =>
  samples
    .subarray(from * SAMPLE_RATE, to * SAMPLE_RATE)
    .reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

const crossings = (samples: Float32Array) =>
  samples.filter((sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0).length;

test.each(macro.inputs.model.options)('drones as %s, within bounds', async (model) => {
  const samples = await play({ params: { model } });

  expect(loudest(samples, 0.2)).toBeGreaterThan(0.2);
  expect(loudest(samples)).toBeLessThanOrEqual(1);
});

test('is silent until it drones or is struck, and a struck note dies away', async () => {
  const silent = await play({ held: {} });
  const struck = await play({ params: { decay: 0.2 }, held: { trigger: 1 } });

  expect(loudest(silent)).toBe(0);
  expect(loudest(struck, 0, 0.05)).toBeGreaterThan(0.2);
  expect(loudest(struck, 0.4)).toBeLessThan(0.02);
});

test('goes up an octave for each 1 at its pitch', async () => {
  // Folded not at all, this is a sine.
  const params = { model: 'fold', harmonics: 0.5, timbre: 0, morph: 0 };
  const low = await play({ params, held: { drone: 1 } });
  const high = await play({ params, held: { drone: 1, pitch: 1 } });

  expect(crossings(high) / crossings(low)).toBeCloseTo(2, 1);
});

test('plucks a string afresh at each strike, which rings on by itself', async () => {
  const params = { model: 'string', harmonics: 1, decay: 4 };
  const struck = await play({ params, held: { trigger: 1 } });

  expect(loudest(struck, 0, 0.05)).toBeGreaterThan(0.1);
  expect(loudest(struck, 0.3, 0.35)).toBeGreaterThan(0.02);
});

// Nothing a model keeps may be unset before its first strike: what is not a number
// would stay in the filter after it, and silence whatever it is mixed into.
test.each(macro.inputs.model.options)('waits for a first strike as %s', async (model) => {
  const context = offline(0.5);
  const node = factories.macro(context, { model, decay: 1 });
  const gate = new ConstantSourceNode(context, { offset: 0 });
  gate.offset.setValueAtTime(1, 0.2);
  node.inputs['trigger']!.connect!(gate);
  gate.start();
  node.outputs['out']!.connect(context.destination);
  await node.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  expect(samples.every((sample) => Number.isFinite(sample))).toBe(true);
  expect(loudest(samples, 0.2)).toBeGreaterThan(0.02);
});
