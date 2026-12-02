import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonDrum } from '../../../src/grundton/drum/grundton-drum.js';

/** A quarter of a second of the module, with its trigger held from the start. */
const hit = async (sound: number, pressed = true) => {
  const context = new OfflineAudioContext(1, 12_000, 48_000);
  const module = instantiate(grundtonDrum, context);
  module.connect('out', context.destination);
  module.set('sound', sound);
  module.set('hit', Number(pressed));
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);
  module.dispose();

  return samples;
};

const loudest = (samples: Float32Array) =>
  samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

const crossings = (samples: Float32Array) =>
  samples.filter((sample, index) => index > 0 && samples[index - 1]! < 0 && sample >= 0).length;

test('is struck by its button, with the sound its switch stands on', async () => {
  const [kick, hat, silent] = await Promise.all([hit(0), hit(2), hit(0, false)]);

  expect(loudest(silent)).toBe(0);
  expect(loudest(kick)).toBeGreaterThan(0.2);
  // A hat is far quicker to move than a kick.
  expect(crossings(hat)).toBeGreaterThan(crossings(kick) * 10);
});
