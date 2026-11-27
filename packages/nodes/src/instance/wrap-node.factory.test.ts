import { expect, test } from 'vitest';
import { factories } from '../registry.factory.js';
import { offline, SAMPLE_RATE } from '../testing/offline.factory.test.fixture.js';
import { peak } from '../testing/peak.factory.test.fixture.js';
import { render } from '../testing/render.factory.test.fixture.js';
import { MAX_DELAY_SECONDS } from '../delay/max-delay-seconds.manifest.js';

test('applies starting values', async () => {
  const context = offline();
  const source = factories.constantSource(context, { offset: 0.5 });
  const amp = factories.gain(context, { gain: 0.5 });

  amp.inputs['in']?.connect?.(source.outputs['out']!);
  amp.outputs['out']?.connect(context.destination);

  expect(peak(await render(context))).toBeCloseTo(0.25);
});

test('starts sources', async () => {
  const context = offline();
  factories.oscillator(context).outputs['out']?.connect(context.destination);

  expect(peak(await render(context))).toBeGreaterThan(0.9);
});

test('is silent after dispose', async () => {
  const context = offline();
  const { outputs, dispose } = factories.constantSource(context);

  outputs['out']?.connect(context.destination);
  dispose();

  expect(peak(await render(context))).toBe(0);
});

test('delays a signal by up to the maximum', async () => {
  const context = offline(MAX_DELAY_SECONDS + 0.1);
  const source = factories.constantSource(context);
  const line = factories.delay(context, { delayTime: MAX_DELAY_SECONDS });

  line.inputs['in']?.connect?.(source.outputs['out']!);
  line.outputs['out']?.connect(context.destination);
  const samples = await render(context);

  // One render quantum short of the delay, nothing may have arrived yet.
  expect(peak(samples.subarray(0, SAMPLE_RATE * MAX_DELAY_SECONDS - 128))).toBe(0);
  expect(samples.at(-1)).toBeCloseTo(1);
});
