import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mountRack } from '../fixtures/mount-rack.js';

const settled = () => new Promise((resolve) => setTimeout(resolve, 50));

test('listens in on the jack pointed at, and shows what it hears there', async () => {
  const { jack, find, probes, reading } = mountRack();
  await settled();

  await userEvent.hover(jack('vco', 'out'));
  expect(probes.at(-1)).toBe('vco.out');

  reading.set({
    kind: 'level',
    value: 0.42,
    reach: 1,
    trace: { kind: 'traces', points: 1, filled: 1, a: new Float32Array(2), b: undefined },
  });
  await settled();

  const tip = find('[data-module="vco"][data-jack="out"] [data-part="jack-tip"]');
  expect(tip.querySelector('[data-part="probe-text"]')!.textContent).toBe('0.42');

  await userEvent.hover(find('[data-part="reset-view"]'));
  expect(probes.at(-1)).toBeUndefined();
});
