import { expect, test } from 'vitest';
import { LENGTH, renderTsuki } from '../../fixtures/render-tsuki.js';

/** Up for the first half. */
const half = Float32Array.from({ length: LENGTH }, (_, frame) => Number(frame < LENGTH / 2));

test.each(['gate', 'hold'])('stays at sustain while %s is up, then dies away', async (jack) => {
  const out = await renderTsuki({ inputs: { [jack]: half } });

  expect(out[LENGTH / 2 - 1]).toBeCloseTo(0.5, 2);
  expect(out[LENGTH - 1]).toBeLessThan(0.01);
});

test('stays up under Hold when the gate falls', async () => {
  const out = await renderTsuki({
    inputs: { gate: half, hold: new Float32Array(LENGTH).fill(1) },
  });

  expect(out[LENGTH - 1]).toBeCloseTo(0.5, 2);
});
