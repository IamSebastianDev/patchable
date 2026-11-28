import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const centre = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { x: left + width / 2, y: top + height / 2 };
};

test('holds the loose end of a cable at the pointer, whatever frames the case', async () => {
  const { jack, find } = mountRack();
  await expect.poll(() => jack('vco', 'out')).toBeTruthy();
  const from = centre(jack('vco', 'out'));
  const to = { clientX: from.x + 120, clientY: from.y + 90 };
  // A wooden case, which has a frame to be mistaken by.
  expect(find('[data-rail]').clientLeft).toBeGreaterThan(0);

  jack('vco', 'out').dispatchEvent(
    new PointerEvent('pointerdown', { clientX: from.x, clientY: from.y, bubbles: true }),
  );
  window.dispatchEvent(new PointerEvent('pointermove', to));

  const loose = () =>
    centre([...document.querySelectorAll('svg.cable')].at(-1)!.querySelectorAll('.plug')[1]!);
  await expect.poll(() => Math.abs(loose().x - to.clientX)).toBeLessThan(1);
  expect(Math.abs(loose().y - to.clientY)).toBeLessThan(1);
  window.dispatchEvent(new PointerEvent('pointercancel'));
});
