import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const shortcut = (target: EventTarget, shiftKey = false) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'z', metaKey: true, shiftKey, bubbles: true }),
  );

/** A pointer somewhere along a line, with snapping held off. */
const at = (x: number) => ({ clientX: x, clientY: 100, altKey: true, bubbles: true });

const idle = (button: HTMLElement) => button.matches(':disabled');

test('undoes and redoes from the rail, which is idle with nothing to do', async () => {
  const { editor, part } = mountWorkshop();
  const undo = part('undo');
  const redo = part('redo');
  expect([idle(undo), idle(redo)]).toEqual([true, true]);

  editor.add('input');
  await expect.poll(() => idle(undo)).toBe(false);
  undo.click();

  expect(editor.spec().controls).toHaveLength(4);
  expect(idle(redo)).toBe(false);
  redo.click();
  expect(editor.spec().controls).toHaveLength(5);
});

test('shows an undone value in its field again', async () => {
  const { editor, input, change, part } = mountWorkshop();
  await expect.poll(() => input('label')?.value).toBe('VCO');

  change(input('label'), 'LFO');
  await expect.poll(editor.canUndo).toBe(true);
  part('undo').click();

  expect(input('label').value).toBe('VCO');
});

test('undoes with the keyboard, but leaves typing to the browser', async () => {
  const { editor, input } = mountWorkshop();
  await expect.poll(() => input('label')?.value).toBe('VCO');
  editor.add('input');
  editor.select(undefined);
  await expect.poll(() => input('label')).toBeTruthy();

  shortcut(input('label'));
  expect(editor.spec().controls).toHaveLength(5);

  shortcut(document.body);
  expect(editor.spec().controls).toHaveLength(4);
  shortcut(document.body, true);
  expect(editor.spec().controls).toHaveLength(5);
});

test('takes a whole drag as one step', async () => {
  const { editor, handle } = mountWorkshop();
  await expect.poll(() => handle('tune')).toBeTruthy();
  const moved = async (x: number) => {
    window.dispatchEvent(new PointerEvent('pointermove', at(x)));
    await new Promise((resolve) => setTimeout(resolve));
  };

  handle('tune').dispatchEvent(new PointerEvent('pointerdown', at(100)));
  await moved(110);
  await moved(120);
  window.dispatchEvent(new PointerEvent('pointerup', at(130)));
  const place = () => editor.spec().controls[0]!.x;
  expect(place()).toBeDefined();

  editor.undo();

  expect(place()).toBeUndefined();
  expect(editor.canUndo()).toBe(false);
});

test.each([
  ['cancelled', 'pointercancel', 130],
  ['brought back to where it began', 'pointerup', 100],
])('makes no step of a drag that is %s', async (_, type, x) => {
  const { editor, handle } = mountWorkshop();
  await expect.poll(() => handle('tune')).toBeTruthy();

  handle('tune').dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(130)));
  window.dispatchEvent(new PointerEvent(type, at(x)));
  await Promise.resolve();

  expect(editor.spec().controls[0]!.x).toBeUndefined();
  expect(editor.canUndo()).toBe(false);
});
