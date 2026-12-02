import { expect, test } from 'vitest';
import { createDiffuseReverb } from '../../src/diffuse-reverb/diffuse-reverb.factory.js';

test('its base decay is independent of size', async () => {
  const rate = 48_000;
  const render = async (size: number) => {
    const context = new OfflineAudioContext(1, rate * 5, rate);
    const reverb = createDiffuseReverb(context, { size, decay: 2, tone: 18000 });
    const buffer = context.createBuffer(1, rate / 4, rate);
    buffer
      .getChannelData(0)
      .set(
        Float32Array.from(
          { length: rate / 4 },
          (_, n) => Math.sin((n * 2 * Math.PI * 250) / rate) * 0.3,
        ),
      );
    const input = new AudioBufferSourceNode(context, { buffer });
    reverb.inputs['left']!.connect!(input);
    input.start();
    reverb.outputs['outLeft']!.connect(context.destination);
    await reverb.ready;
    const samples = (await context.startRendering()).getChannelData(0);
    reverb.dispose();
    const power = (start: number) =>
      samples
        .subarray(start * rate, (start + 0.5) * rate)
        .reduce((sum, value) => sum + value * value, 0);
    return 10 * Math.log10(power(2) / power(1));
  };
  const small = await render(0.5);
  const large = await render(2);
  expect(small).toBeLessThan(-25);
  expect(small).toBeGreaterThan(-37.5);
  expect(large).toBeLessThan(-25);
  expect(large).toBeGreaterThan(-37.5);
  expect(Math.abs(small - large)).toBeLessThan(8);
});
