import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (clientX: number, clientY: number) => ({ clientX, clientY, bubbles: true });
const rect = (element: Element) => element.getBoundingClientRect();
const panel = () => document.querySelector('[data-module="draft"]')!;

const drag = (element: Element, dx: number, dy: number) => {
  element.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(100 + dx, 100 + dy)));
  window.dispatchEvent(new PointerEvent('pointerup', at(100 + dx, 100 + dy)));
};

const space = (type: 'keydown' | 'keyup') =>
  window.dispatchEvent(new KeyboardEvent(type, { key: ' ' }));

/** Drags with Space held, which moves the canvas. */
const pan = (element: Element, dx: number, dy: number) => {
  space('keydown');
  drag(element, dx, dy);
  space('keyup');
};

/** Zooms about the top left corner of what is drawn. */
const zoom = (stage: Element, deltaY: number) => {
  const [front, back] = ['[data-module="draft"]', '[data-board]'].map((selector) =>
    document.querySelector(selector)!,
  );
  const { x, y } = rect(front!.getBoundingClientRect().width > 0 ? front! : back!);
  stage.dispatchEvent(
    new WheelEvent('wheel', { deltaY, ctrlKey: true, clientX: x, clientY: y, cancelable: true }),
  );
};

test('moves the canvas when dragged with Space held', () => {
  const { part } = mountWorkshop();
  const before = rect(panel());

  pan(part('stage'), 40, 25);

  expect([rect(panel()).x - before.x, rect(panel()).y - before.y]).toEqual([40, 25]);
});

test('leaves the canvas alone when a control is dragged', () => {
  const { handle } = mountWorkshop();
  const before = rect(panel());

  drag(handle('tune'), 20, 0);

  expect(rect(panel()).x).toBe(before.x);
});

test('moves the canvas when scrolled', () => {
  const { part } = mountWorkshop();
  const before = rect(panel());

  part('stage').dispatchEvent(new WheelEvent('wheel', { deltaX: 10, deltaY: 30 }));

  expect([rect(panel()).x - before.x, rect(panel()).y - before.y]).toEqual([-10, -30]);
});

test('zooms towards the pointer, and resets', () => {
  const { part } = mountWorkshop();
  const before = rect(panel());

  zoom(part('stage'), -50);

  // The corner under the pointer stays, while the panel grows from it. A made-up
  // pointer sits on whole pixels, so the corner may be off by less than one.
  expect(rect(panel()).width).toBeGreaterThan(before.width * 1.5);
  expect(Math.abs(rect(panel()).x - before.x)).toBeLessThan(1);
  expect(part('reset-view').textContent?.trim()).toBe('165%');

  part('reset-view').click();
  expect(rect(panel()).width).toBeCloseTo(before.width);
});

test('moves a control by the right amount while zoomed', () => {
  const { part, handle, control } = mountWorkshop();
  zoom(part('stage'), -Math.log(2) * 100);

  drag(handle('out'), 20, -60);

  expect(control('out')).toMatchObject({ x: 55, y: 306 });
});

test('draws the wire in hand where the pointer is while zoomed', () => {
  const { part, pin, all } = mountWorkshop();
  part('flip').click();
  zoom(part('stage'), Math.log(2) * 100);

  grab(pin('tune')).moveOver(pin('osc.detune'));

  const held = all('[data-part="wire"]').at(-1)!.getAttribute('d')!;
  expect(held.startsWith(`M ${Number.parseFloat(pin('tune').style.left)} `)).toBe(true);
});

test('keeps the view on a flip', () => {
  const { part } = mountWorkshop();
  pan(part('stage'), 30, 10);
  const front = rect(panel());

  part('flip').click();

  const board = rect(document.querySelector('[data-board]')!);
  expect([board.x, board.y]).toEqual([front.x, front.y]);
});
