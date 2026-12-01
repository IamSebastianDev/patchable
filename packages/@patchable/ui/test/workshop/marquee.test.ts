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
