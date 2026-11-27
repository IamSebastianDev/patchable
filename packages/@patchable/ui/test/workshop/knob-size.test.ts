import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const at = (x: number) => ({ clientX: x, clientY: x, bubbles: true });
const dial = () => document.querySelector<HTMLElement>('[data-part="knob-dial"]')!;
const label = () => document.querySelector<HTMLElement>('[data-part="knob-value"]')!;
const centre = () => {
  const { left, top, width, height } = dial().getBoundingClientRect();

  return [left + width / 2, top + height / 2];
};

/** A workshop with the oscillator's knob selected. */
const selected = async () => {
  const workshop = mountWorkshop();
  workshop.editor.select(workshop.editor.model().controls()[0]);
  await expect.poll(() => workshop.input('size')).toBeTruthy();

  return workshop;
};

test('draws a larger knob around the same place, lettering as it was', async () => {
  const { input, change } = await selected();
  const before = { centre: centre(), lettering: getComputedStyle(label()).fontSize };
  expect(dial().offsetWidth).toBe(44);

  change(input('size'), '70');

  expect(dial().offsetWidth).toBe(70);
  expect(centre()).toEqual(before.centre);
  expect(getComputedStyle(label()).fontSize).toBe(before.lettering);
});

test('resizes a knob from its corner, no smaller than can be used', async () => {
  const { editor, part } = await selected();
  const drag = (to: number) => {
    part('resize').dispatchEvent(new PointerEvent('pointerdown', at(100)));
    window.dispatchEvent(new PointerEvent('pointerup', at(to)));
  };

  drag(120);
  expect(editor.spec().controls[0]).toMatchObject({ size: 84 });
  drag(0);
  expect(editor.spec().controls[0]).toMatchObject({ size: 20 });
});

test('offers no resizing for a jack', async () => {
  const { editor, all } = mountWorkshop();
  editor.select(editor.model().controls()[1]);
  await Promise.resolve();

  expect(all('[data-part="resize"]').filter((grip) => !grip.hidden)).toEqual([]);
});
