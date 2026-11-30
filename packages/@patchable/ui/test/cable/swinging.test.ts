import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

/** The path of the last cable drawn, which is the one in the hand. */
const path = () =>
  [...document.querySelectorAll('svg.cable .cable-body')].at(-1)!.getAttribute('d')!;

test('swings the cable in the hand as it is moved, and lets it settle', async () => {
  const { jack } = mountRack();
  await expect.poll(() => jack('vco', 'out')).toBeTruthy();
  const { left, top } = jack('vco', 'out').getBoundingClientRect();
  jack('vco', 'out').dispatchEvent(
    new PointerEvent('pointerdown', { clientX: left, clientY: top, bubbles: true }),
  );

  /** How far the droop is off to the side of the end it hangs from. */
  const off = () => {
    const [x = 0, , control = 0] = path()
      .match(/-?[\d.]+/g)!
      .map(Number);

    return control - x;
  };

  window.dispatchEvent(new PointerEvent('pointermove', { clientX: left + 20, clientY: top }));
  await expect.poll(path).not.toBe('');
  window.dispatchEvent(new PointerEvent('pointermove', { clientX: left + 120, clientY: top }));

  expect(off()).toBeLessThan(-10);
  await expect.poll(off, { timeout: 4000 }).toBe(0);
  window.dispatchEvent(new PointerEvent('pointercancel'));
});
