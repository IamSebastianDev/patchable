import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { SAMPLE_RATE } from './fixtures/offline.js';

type Params = Readonly<Record<string, number | string>>;

type Options = {
  readonly out?: string;
  readonly params?: Params;
  /** How long the gate is up, from the start, in seconds. */
  readonly held?: number;
};

const settings = { attack: 0.1, decay: 0.1, sustain: 0.5, release: 0.1, shape: 0 };

/** Half a second of one output, with the gate up for a while. */
const run = async ({ out = 'out', params = {}, held = 0.35 }: Options = {}) => {
  const context = new OfflineAudioContext(1, SAMPLE_RATE / 2, SAMPLE_RATE);
  const node = factories.contour(context, { ...settings, ...params });
  const gate = new ConstantSourceNode(context, { offset: 1 });
  gate.offset.setValueAtTime(0, held);
  node.inputs['gate']!.connect!(gate);
  gate.start();
  node.outputs[out]!.connect(context.destination);
  await node.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return (time: number) => Math.round(samples[Math.round(time * SAMPLE_RATE)]! * 100) / 100;
};

test('rises, falls to its sustain, holds and releases, in straight lines', async () => {
  const at = await run();

  expect([at(0.05), at(0.1), at(0.15), at(0.3), at(0.4), at(0.47)]).toEqual([
    0.5, 1, 0.75, 0.5, 0.25, 0,
  ]);
});

test('bends its stages when shaped', async () => {
  expect((await run({ params: { shape: 1 } }))(0.05)).toBeGreaterThan(0.8);
});

test('releases as the gate falls in gate mode, and finishes its attack in trig mode', async () => {
  const gate = await run({ held: 0.05 });
  const trig = await run({ held: 0.05, params: { mode: 'trig' } });

  expect([gate(0.1), trig(0.099), trig(0.15)]).toEqual([0.25, 0.99, 0.5]);
});

test('has a gate up for each stage and a pulse as each begins', async () => {
  const decay = await run({ out: 'decayGate' });
  const pulses = await run({ out: 'trigger' });

  expect([decay(0.05), decay(0.15), decay(0.3)]).toEqual([0, 1, 0]);
  expect([0.002, 0.05, 0.102, 0.202, 0.352].map(pulses)).toEqual([1, 0, 1, 1, 1]);
});

test('skips the sustain with none of it, and the decay with all of it', async () => {
  const none = await run({ out: 'sustainGate', params: { sustain: 0 } });
  const all = await run({ out: 'decayGate', params: { sustain: 1 } });

  expect([none(0.3), all(0.15)]).toEqual([0, 0]);
});
