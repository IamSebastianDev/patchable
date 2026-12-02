import { expect, test } from 'vitest';
import { baaamSnr } from '../../../src/sheepy-tunes/baaam-snr/baaam-snr.js';
import { strike } from '../../fixtures/strike.js';

const hit = (knobs: Readonly<Record<string, number>> = {}) =>
  strike(baaamSnr, { out: 'snare_out', knobs });

test('cracks at once and dies away', async () => {
  const { peak } = await hit();

  expect(peak(0, 0.02)).toBeGreaterThan(0.5);
  expect(peak(0.5, 0.6)).toBeLessThan(0.01);
});

test('is a tuned head with no snap, and noise with all of it', async () => {
  const head = (await hit({ snap: 0 })).rises(0.05, 0.15);
  const wires = (await hit({ snap: 1 })).rises(0.05, 0.15);

  expect(head).toBeLessThan(500);
  expect(wires).toBeGreaterThan(3000);
});

test('rattles on as long as Decay has it', async () => {
  expect((await hit({ decay: 2, snap: 1 })).peak(0.5, 0.6)).toBeGreaterThan(0.02);
});
