import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (x: number, y: number) => ({ clientX: x, clientY: y, bubbles: true });

const grip = () =>
  [...document.querySelectorAll<HTMLElement>('[data-part="resize"]')].find(
    (found) => !found.hidden,
  );
const decal = () => document.querySelector<SVGElement>('[data-part="decal"]')!;

/** A workshop with a new decal, selected as new things are. */
const withDecal = async () => {
  const workshop = mountWorkshop();
  workshop.part('add-decal-square').click();
  await expect.poll(grip).toBeTruthy();

  return workshop;
};

test('grows a decal by dragging its corner, as one step to undo', async () => {
  const { editor } = await withDecal();
  await Promise.resolve();

  grip()!.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(110, 110)));
  expect(decal().style.width).toBe('68px');
  window.dispatchEvent(new PointerEvent('pointerup', at(120, 120)));

  expect(editor.spec().controls.at(-1)).toMatchObject({ size: 88 });
  editor.undo();
  expect(decal().style.width).toBe('48px');
  expect(editor.spec().controls.at(-1)).not.toHaveProperty('size');
});

test('stretches a decal into a rectangle', async () => {
  const { editor } = await withDecal();

  grip()!.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(120, 100)));

  expect(editor.spec().controls.at(-1)).toMatchObject({ size: 88, height: 48 });
  expect([decal().style.width, decal().style.height]).toEqual(['88px', '48px']);
});

test('keeps the shape of a stretched decal while Shift is held', async () => {
  const { editor } = await withDecal();
  grip()!.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(124, 100)));
  await Promise.resolve();

  grip()!.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', { ...at(148, 100), shiftKey: true }));

  expect(editor.spec().controls.at(-1)).toMatchObject({ size: 192, height: 96 });
});

test('shows the grip only on the selected one', async () => {
  const { editor } = await withDecal();

  editor.select(undefined);

  expect(grip()).toBeUndefined();
});

test('never shrinks one out of reach', async () => {
  const { editor } = await withDecal();

  grip()!.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(0, 0)));

  expect(editor.spec().controls.at(-1)).toMatchObject({ size: 8 });
});

test('blends a decal with the panel as picked', async () => {
  const { find, change } = await withDecal();
  const blend = find('[data-field="blend"]');

  if (blend instanceof HTMLSelectElement) change(blend, 'multiply');

  expect(getComputedStyle(decal()).mixBlendMode).toBe('multiply');
});
