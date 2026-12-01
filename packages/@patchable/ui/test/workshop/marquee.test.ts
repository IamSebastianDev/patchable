import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

/** Draws from the panel's top left corner to its bottom right one. */
const drawOver = (panel: Element, keys: PointerEventInit = {}) => {
  const { left, top, right, bottom } = panel.getBoundingClientRect();
  const from = { clientX: left + 1, clientY: top + 1, bubbles: true, ...keys };
  panel.dispatchEvent(new PointerEvent('pointerdown', from));
  window.dispatchEvent(new PointerEvent('pointerup', { clientX: right, clientY: bottom }));
};

test('chooses what a rectangle drawn on the panel touches', async () => {
  const { editor, find, part } = mountWorkshop();
  await expect.poll(() => find('[data-handle="out"]')).toBeTruthy();

  drawOver(find('[data-module="draft"]'));

  expect(editor.chosen()).toEqual(editor.model().controls());
  expect(part('marquee').style.display).toBe('none');
});

test('leaves out what is locked', async () => {
  const { editor, find } = mountWorkshop();
  await expect.poll(() => find('[data-handle="out"]')).toBeTruthy();
  const [first, ...rest] = editor.model().controls();
  first!.locked.set(true);

  drawOver(find('[data-module="draft"]'));

  expect(editor.chosen()).toEqual(rest);
});

test('starts beside the panel too', async () => {
  const { editor, find, part } = mountWorkshop();
  await expect.poll(() => find('[data-handle="out"]')).toBeTruthy();

  drawOver(part('stage'));

  expect(editor.chosen()).toEqual(editor.model().controls());
});

test('chooses nodes on the back', async () => {
  const { editor, find, part } = mountWorkshop();
  editor.flip();
  await expect.poll(() => find('[data-chip]').checkVisibility()).toBe(true);

  drawOver(part('stage'));

  expect(editor.chosen()).toEqual(editor.model().nodes());
});

test('moves the canvas instead while Space is held, even over a control', async () => {
  const { editor, find } = mountWorkshop();
  await expect.poll(() => find('[data-handle="out"]')).toBeTruthy();
  const handle = find('[data-handle="out"]');
  const before = handle.getBoundingClientRect();
  const at = { clientX: 100, clientY: 100, bubbles: true };

  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  handle.dispatchEvent(new PointerEvent('pointerdown', at));
  window.dispatchEvent(new PointerEvent('pointermove', { clientX: 140, clientY: 100 }));
  window.dispatchEvent(new PointerEvent('pointerup', { clientX: 140, clientY: 100 }));
  window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));

  await expect.poll(() => handle.getBoundingClientRect().left - before.left).toBe(40);
  expect(editor.chosen()).toEqual([]);
});
