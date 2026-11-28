import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';
import { peak } from './fixtures/peak.js';
import { render } from './fixtures/render.js';

const SECONDS = 0.5;

/** What reaches the speakers of a signal, fed into as many outputs as asked. */
const heard = async (at: (time: number) => number, outputs = 1) => {
  const context = offline(SECONDS);
  const buffer = new AudioBuffer({ length: context.length, sampleRate: SAMPLE_RATE });
  buffer.copyToChannel(
    Float32Array.from({ length: context.length }, (_, index) => at(index / SAMPLE_RATE)),
    0,
  );
  const source = new AudioBufferSourceNode(context, { buffer });
  Array.from({ length: outputs }, () => factories.destination(context)).forEach((out) =>
    out.inputs['in']!.connect!(source),
  );
  source.start();

  // The last tenth, by when what stood still has been taken away.
  return (await render(context)).slice(-SAMPLE_RATE / 10);
};

const sine = (amplitude: number) => (time: number) =>
  amplitude * Math.sin(2 * Math.PI * 440 * time);

test('lets a signal of an ordinary level through as it is', async () => {
  expect(peak(await heard(sine(0.5)))).toBeCloseTo(0.5, 2);
});

test('holds the loudest signal under the ceiling', async () => {
  const loud = peak(await heard(sine(20)));

  expect(loud).toBeLessThanOrEqual(0.9501);
  expect(loud).toBeGreaterThan(0.9);
});

test('holds all outputs together under one ceiling', async () => {
  expect(peak(await heard(sine(0.8), 3))).toBeLessThanOrEqual(0.9501);
});

test('takes away a level that stands still', async () => {
  expect(peak(await heard(() => 0.5))).toBeLessThan(0.01);
});
