import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (x: number) => ({ clientX: x, clientY: 100, bubbles: true });

/** Presses on something and lets go, having moved this far. */
const click = (target: Element, moved = 0) => {
  target.dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(100 + moved)));
};

/** A workshop with the oscillator's knob selected. */
const selected = async () => {
  const workshop = mountWorkshop();
  workshop.press(workshop.handle('tune'));
  await expect.poll(() => workshop.input('min')).toBeTruthy();

  return workshop;
};

test.each(['[data-part="stage"]', '[data-module="draft"]'])(
  'lets go of the selection on a click on %s, back to the module',
  async (where) => {
    const { editor, find, input } = await selected();

    click(find(where));

    expect(editor.selection()).toBeUndefined();
    await expect.poll(() => input('name')).toBeTruthy();
  },
);

test('lets go of it with Escape', async () => {
  const { editor, part } = await selected();

  part('stage').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  expect(editor.selection()).toBeUndefined();
});

test('keeps it while the canvas is being moved, or something on it pressed', async () => {
  const { editor, part, handle } = await selected();

  window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  click(part('stage'), 40);
  window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
  expect(editor.selection()).toBeDefined();
  click(handle('out'));
  expect(editor.selection()?.id()).toBe('out');
});
