import { expect, test } from 'vitest';
import { baaamTss } from '../../../src/sheepy-tunes/baaam-tss/baaam-tss.js';
import { strike } from '../../fixtures/strike.js';

const hit = (into: Readonly<Record<string, number>> = {}) =>
  strike(baaamTss, { out: 'hats_out', into });

test('is short while closed, with nearly nothing low about it', async () => {
  const { peak, rises } = await hit();

  expect(peak(0, 0.02)).toBeGreaterThan(0.3);
  expect(peak(0.2, 0.3)).toBeLessThan(0.01);
  expect(rises(0, 0.05)).toBeGreaterThan(3000);
});

test('rings on when the gate is high as it is struck', async () => {
  expect((await hit({ open_in: 1 })).peak(0.2, 0.3)).toBeGreaterThan(0.05);
});

// A sequencer's beat is a pulse of a few milliseconds, gone long before the hat.
test('stays open after a short pulse at the gate', async () => {
  const { peak } = await strike(baaamTss, {
    out: 'hats_out',
    into: { open_in: 1 },
    until: { open_in: 0.02 },
  });

  expect(peak(0.2, 0.3)).toBeGreaterThan(0.05);
});
