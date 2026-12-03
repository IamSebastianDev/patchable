import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { hoverHints } from '../../src/shared/hover-hints.js';
import { mountRack } from '../fixtures/mount-rack.js';

const settled = () => new Promise((resolve) => setTimeout(resolve, 50));

afterEach(() => hoverHints.tooltips.set(true));

test('dismisses the signal inspector with tooltips and leaves highlighting enabled', async () => {
  const { jack, probes, cables, find } = mountRack();
  cables.set([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' } },
  ]);
  await settled();
  await userEvent.hover(jack('out', 'r'));
  expect(probes.at(-1)).toBe('out.r');

  hoverHints.tooltips.set(false);
  expect(probes.at(-1)).toBeUndefined();
  await userEvent.hover(jack('out', 'l'));
  expect(probes.at(-1)).toBeUndefined();
  expect(find('svg.cable[data-faded="true"]')).toBeTruthy();

  hoverHints.tooltips.set(true);
  await userEvent.hover(jack('out', 'r'));
  expect(probes.at(-1)).toBe('out.r');
});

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
