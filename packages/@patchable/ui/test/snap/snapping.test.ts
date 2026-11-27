import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (clientX: number, clientY: number, altKey = false) => ({
  clientX,
  clientY,
  altKey,
  bubbles: true,
});

/** Both faces have guides, so take the one that is showing. */
const guide = (axis: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-guide="${axis}"]`)].find(
    (line) => !line.closest('[hidden]'),
  )!;
const shown = (axis: string) => getComputedStyle(guide(axis)).display !== 'none';

/** Picks something up and holds it that far from where it was. */
const hold = (element: Element, dx: number, dy: number, alt = false) => {
  element.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(100 + dx, 100 + dy, alt)));

  return () => window.dispatchEvent(new PointerEvent('pointerup', at(100 + dx, 100 + dy, alt)));
};

// The oscillator panel is 90 wide: `tune` sits at (45, 96), `out` at (45, 336).
test('snaps a control onto the middle of the panel, with a guide', () => {
  const { handle, control } = mountWorkshop();

  const release = hold(handle('out'), 4, -40);
  expect(shown('x')).toBe(true);
  expect(guide('x').style.left).toBe('45px');

  release();
  expect(control('out')).toMatchObject({ x: 45, y: 296 });
  expect(shown('x')).toBe(false);
});

test('snaps a control level with another', () => {
  const { handle, control } = mountWorkshop();

  hold(handle('out'), 20, -236)();

  expect(control('out')).toMatchObject({ x: 65, y: 96 });
});

test('places freely while Alt is held', () => {
  const { handle, control } = mountWorkshop();

  const release = hold(handle('out'), 4, -40, true);
  expect(shown('x')).toBe(false);

  release();
  expect(control('out')).toMatchObject({ x: 49, y: 296 });
});

test('lines a node up with another node', () => {
  const { part, chip, node } = mountWorkshop();
  part('side-back').click();
  part('insert-gain').click();
  const left = (id: string) => chip(id).offsetLeft;
  const target = left('osc');

  const release = hold(chip('gain1'), 5, 120);
  expect(shown('x')).toBe(true);

  release();
  expect(node('gain1')?.x).toBe(target);
});
