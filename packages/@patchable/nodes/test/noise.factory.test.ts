import { expect, test } from 'vitest';
import { createNoise } from '../src/noise/noise.factory.js';

const RATE = 48_000;

/** A second of one of the outputs. */
const heard = async (out: 'out' | 'pink') => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  createNoise(context).outputs[out]!.connect(context.destination);

  return (await context.startRendering()).getChannelData(0);
};

const rms = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);

/** How much it moves from sample to sample, for its size: high for high pitches. */
const brightness = (samples: Float32Array) =>
  rms(samples.map((sample, at) => sample - (samples[at - 1] ?? sample))) / rms(samples);

test.each(['out', 'pink'] as const)('gives %s noise within full scale', async (out) => {
  const samples = await heard(out);

  expect(rms(samples)).toBeGreaterThan(0.1);
  expect(samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)).toBeLessThanOrEqual(
    1,
  );
});

test('has far less of the high pitches in pink than in white', async () => {
  expect(brightness(await heard('pink'))).toBeLessThan(brightness(await heard('out')) / 2);
});
