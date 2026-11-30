import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const mounted = () => {
  const rack = mountRack();
  const slider = (part: string) => {
    const found = rack.find(`[data-part="${part}"]`);
    if (!(found instanceof HTMLInputElement)) throw new Error(`No slider ${part}.`);

    return found;
  };
  /** How much is seen of the patched cable. */
  const seen = () => getComputedStyle(rack.find('[data-part="cable"]')).opacity;

  const slide = (part: string, to: number) => {
    slider(part).value = String(to);
    slider(part).dispatchEvent(new Event('input', { bubbles: true }));
  };

  /** Clicks the middle of the patched cable. */
  const pick = () => {
    const path: Element = rack.find('path[data-cable="out.l"]');
    if (!(path instanceof SVGPathElement)) throw new Error('expected a path');

    const middle = path.getPointAtLength(path.getTotalLength() / 2);
    const { x, y } = middle.matrixTransform(path.getScreenCTM()!);
    const at = { clientX: x, clientY: y, bubbles: true };
    rack.find('[data-part="stage"]').dispatchEvent(new PointerEvent('pointerdown', at));
    window.dispatchEvent(new PointerEvent('pointerup', at));
  };

  return { ...rack, slider, seen, slide, pick };
};

test('makes every cable fainter at once', async () => {
  const { slide, seen } = mounted();
  expect(seen()).toBe('1');

  slide('usual-opacity', 0.3);

  await expect.poll(seen).toBe('0.3');
});

test('gives one cable an opacity of its own, until a double click takes it away', async () => {
  const { slide, slider, seen, pick, cables, cableOpacity } = mounted();
  cableOpacity.set(0.3);
  pick();
  await expect.poll(() => slider('picked-opacity').value).toBe('0.3');

  slide('picked-opacity', 0.8);
  cableOpacity.set(0.5);

  await expect.poll(seen).toBe('0.8');
  expect(cables()[0]!.opacity).toBe(0.8);
  slider('picked-opacity').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  await expect.poll(() => slider('picked-opacity').value).toBe('0.5');
  expect(cables()[0]).not.toHaveProperty('opacity');
});

test('shows a faint cable whole while its jack is pointed at', async () => {
  const { jack, seen, cableOpacity } = mounted();
  cableOpacity.set(0.2);
  await expect.poll(() => jack('out', 'l')).toBeTruthy();

  jack('out', 'l').dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));

  await expect.poll(seen).toBe('1');
});
