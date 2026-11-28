import { expect, test } from 'vitest';
import { outputBus } from '../src/destination/output-bus.js';
import { recordOutput } from '../src/destination/record-output.js';

test('takes down what is played, as a stereo WAV file', async () => {
  const context = new OfflineAudioContext(2, 12_800, 48_000);
  const take = recordOutput(context);
  await take.ready;
  const tone = new OscillatorNode(context);
  tone.connect(outputBus(context).input);
  tone.start();

  await context.startRendering();
  // The blocks are still on their way from the audio thread.
  await new Promise((resolve) => setTimeout(resolve, 200));
  const file = take.stop()!;
  const bytes = new DataView(await file.arrayBuffer());
  const samples = new Int16Array(bytes.buffer, 44);

  expect([file.type, bytes.getUint16(22, true), bytes.getUint32(24, true)]).toEqual([
    'audio/wav',
    2,
    48_000,
  ]);
  expect([samples.length, bytes.getUint32(40, true)]).toEqual([25_600, 51_200]);
  expect(samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)).toBeGreaterThan(
    16_000,
  );
});

test('gives nothing where it was stopped before it began', () => {
  expect(recordOutput(new OfflineAudioContext(2, 128, 48_000)).stop()).toBeUndefined();
});
