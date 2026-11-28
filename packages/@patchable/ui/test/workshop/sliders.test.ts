import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (y: number) => ({ clientX: 100, clientY: y, bubbles: true });
const track = () => document.querySelector<HTMLElement>('[data-part="slider-track"]')!;
const cap = () => document.querySelector<HTMLElement>('[data-part="slider-cap"]')!;

/** How far the cap is down the track, in pixels. */
const capAt = () => cap().getBoundingClientRect().top - track().getBoundingClientRect().top;

/** A workshop with a new slider, selected as new things are. */
const withSlider = async () => {
  const workshop = mountWorkshop();
  workshop.part('add-slider').click();
  await expect.poll(track).toBeTruthy();

  return workshop;
};

test('adds a slider, its cap half way along', async () => {
  const { editor } = await withSlider();

  expect(editor.issues()).toEqual([]);
  expect(track().offsetHeight).toBe(56);
  expect(capAt()).toBe(22);
});

test('moves the cap as far as the pointer is dragged', async () => {
  const { editor } = await withSlider();

  track().dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(89)));
  window.dispatchEvent(new PointerEvent('pointerup', at(89)));

  expect(capAt()).toBe(11);
  expect(editor.spec().controls.at(-1)).toMatchObject({ default: 0.75 });
});

test('keeps the cap under the pointer on a magnified panel', async () => {
  const { find } = await withSlider();
  find('[data-world]').style.transform = 'scale(2)';
  const before = capAt();

  track().dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(78)));
  window.dispatchEvent(new PointerEvent('pointerup', at(78)));

  expect(before - capAt()).toBeCloseTo(22);
});

test('grows longer from its corner', async () => {
  const { editor, all } = await withSlider();
  const grip = all('[data-part="resize"]').find((found) => !found.hidden)!;

  grip.dispatchEvent(new PointerEvent('pointerdown', at(100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(122)));

  expect(editor.spec().controls.at(-1)).toMatchObject({ size: 100 });
  expect(track().offsetHeight).toBe(100);
});
