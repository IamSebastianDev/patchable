import { afterEach, expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const root = document.documentElement;
afterEach(() => delete root.dataset['performance']);

test('gives lights no layer of their own, and lets nothing move, in performance mode', async () => {
  const { find, powered } = mountRack();
  const lamp = () => find('[data-module="psu"] .led-lamp, [data-slot] .led-lamp');
  await expect.poll(lamp).toBeTruthy();
  powered.set(true);
  const layer = () => getComputedStyle(lamp(), '::after').willChange;
  await expect.poll(layer).toBe('opacity');

  root.dataset['performance'] = 'true';

  expect([layer(), getComputedStyle(lamp()).transitionDuration]).toEqual(['auto', '0s']);
});
