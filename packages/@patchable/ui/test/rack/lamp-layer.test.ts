import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

// Without layers a rack of flickering lights drops to under half its frames.
test('gives lights a layer of their own only while their module has power', async () => {
  const { find, powered } = mountRack();
  const lamp = () => find('[data-module="psu"] .led-lamp, [data-slot] .led-lamp');
  await expect.poll(lamp).toBeTruthy();
  const layer = () => getComputedStyle(lamp(), '::after').willChange;
  const slot = lamp().closest<HTMLElement>('[data-slot]')!;
  expect([slot.dataset['powered'], layer()]).toEqual(['false', 'auto']);

  powered.set(true);

  await expect.poll(() => [slot.dataset['powered'], layer()]).toEqual(['true', 'opacity']);
});
