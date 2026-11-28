import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (x: number, y: number) => ({ clientX: x, clientY: y, bubbles: true });

test('shows a grid on demand, with rows as far apart as typed', () => {
  const { part, change } = mountWorkshop();
  expect(part('grid').hidden).toBe(true);

  part('grid-toggle').click();
  const step = part('grid-step');
  if (step instanceof HTMLInputElement) change(step, '30');

  expect(part('grid').hidden).toBe(false);
  expect(part('grid').style.getPropertyValue('--row')).toBe('30px');
});

test('snaps a dragged control to the grid while it shows', () => {
  const { editor, part, handle } = mountWorkshop();
  const knob = editor.model().controls()[0]!;
  part('grid-toggle').click();
  const from = { x: 40, y: 100 };
  knob.x.set(from.x);
  knob.y.set(from.y);

  // Three pixels short of a crossing, two columns and three rows away.
  const to = { x: (Math.round(from.x / 15) + 2) * 15, y: (Math.round(from.y / 20) + 3) * 20 };
  handle('tune').dispatchEvent(new PointerEvent('pointerdown', at(0, 0)));
  window.dispatchEvent(new PointerEvent('pointerup', at(to.x - from.x - 3, to.y - from.y - 3)));

  expect([knob.x(), knob.y()]).toEqual([to.x, to.y]);
});
