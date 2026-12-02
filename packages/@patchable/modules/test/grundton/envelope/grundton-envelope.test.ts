import { instantiate, patch } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonEnvelope } from '../../../src/grundton/envelope/grundton-envelope.js';
import { oscillator } from '@repository/fixtures';
import { grundtonAmp } from '../../../src/grundton/amp/grundton-amp.js';
import { listen } from '../../fixtures/listen.js';
import { offline } from '../../fixtures/offline.js';

const RATE = 48_000;

/** An oscillator through an amplifier, which the envelope opens. */
const voice = async () => {
  const context = offline();
  const source = instantiate(oscillator, context);
  const shape = instantiate(grundtonEnvelope, context);
  const amp = instantiate(grundtonAmp, context);
  await shape.ready;

  patch({ from: { module: source, jack: 'out' }, to: { module: amp, jack: 'in_1' } });
  patch({ from: { module: shape, jack: 'out' }, to: { module: amp, jack: 'cv_in_1' } });
  amp.set('cv_1', 0);
  amp.connect('out_1', context.destination);

  return { context, shape };
};

/** Two seconds of one output, with Play held for the first 20 ms of it. */
const struck = async (out: string, bounce: number) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const shape = instantiate(grundtonEnvelope, context);
  Object.entries({ attack: 0.001, decay: 0.2, sustain: 0, release: 0.2, bounce }).forEach(
    ([knob, value]) => shape.set(knob, value),
  );
  const gate = new ConstantSourceNode(context, { offset: 1 });
  const inlet = shape.inlet('gate');
  inlet.occupy();
  gate.connect(inlet.node);
  gate.start();
  gate.stop(0.02);
  shape.connect(out, context.destination);
  await shape.ready;

  return (await context.startRendering()).getChannelData(0);
};

const pulses = (samples: Float32Array) =>
  samples.filter((value, at) => value > 0.5 && (at === 0 || samples[at - 1]! <= 0.5)).length;

/** The loudest of what comes after some seconds. */
const after = (samples: Float32Array, seconds: number) =>
  samples.subarray(RATE * seconds).reduce((most, value) => Math.max(most, value), 0);

test('is silent until it is played', async () => {
  const { context } = await voice();

  expect(await listen(context)).toMatchObject([{ peak: 0 }, { peak: 0 }]);
});

test('sounds while its button is down', async () => {
  const { context, shape } = await voice();

  shape.set('play', 1);

  expect((await listen(context))[0]!.peak).toBeGreaterThan(0.9);
});

test('dies away once, without a hit, while Bounce is down', async () => {
  expect(pulses(await struck('hit', 0))).toBe(0);
  expect(after(await struck('out', 0), 0.5)).toBeLessThan(0.01);
});

test('springs back with a hit each time, the higher the more often', async () => {
  const [some, much] = [pulses(await struck('hit', 0.4)), pulses(await struck('hit', 0.8))];

  expect(some).toBeGreaterThan(1);
  expect(much).toBeGreaterThan(some);
  expect(after(await struck('out', 0.8), 0.4)).toBeGreaterThan(0.2);
});

test('comes to rest', async () => {
  const [shape, hits] = [await struck('out', 0.6), await struck('hit', 0.6)];

  expect(after(shape, 1.8)).toBeLessThan(0.01);
  expect(after(hits, 1.8)).toBe(0);
});
