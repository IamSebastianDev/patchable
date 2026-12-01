import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const stencil = () =>
  document.querySelector<HTMLElement>('[data-part="stencil"]:not([data-hidden="true"])');
const lights = () => document.querySelectorAll('[data-part="back-light"]');

/** A workshop with a decal and an LED, the LED not yet behind it. */
const withBoth = () => {
  const workshop = mountWorkshop();
  workshop.find('[data-section="design"]').click();
  workshop.part('add-decal-circle').click();
  workshop.part('add-led').click();
  const [decal, led] = workshop.editor.model().controls().slice(-2);
  if (!decal || led?.kind !== 'led') throw new Error('expected a decal and an LED');

  return { ...workshop, decal, led };
};

test('shines an LED through the printing it is put behind', async () => {
  const { editor, find, decal, led } = withBoth();
  expect(stencil()).toBeNull();

  led.behind.set(decal);

  await expect.poll(stencil).toBeTruthy();
  expect(lights()).toHaveLength(1);
  expect(stencil()!.style.maskImage).toContain('data:image/svg+xml');
  expect(find('[data-part="decal"]').checkVisibility({ visibilityProperty: true })).toBe(false);
  expect(find('.led').checkVisibility()).toBe(false);
  expect(editor.issues()).toEqual([]);
  expect(editor.spec().controls.at(-1)).toMatchObject({ behind: decal.id() });
});

test('gives the LED back when the printing is deleted', async () => {
  const { editor, find, decal, led } = withBoth();
  led.behind.set(decal);

  editor.select(decal);
  editor.removeSelected();

  expect(led.behind()).toBeUndefined();
  expect(editor.issues()).toEqual([]);
  await expect.poll(() => find('.led').checkVisibility()).toBe(true);
});

test('picks what an LED is behind from the printing there is', async () => {
  const { editor, find, input, change, decal, led } = withBoth();
  find('[data-section="properties"]').click();
  editor.select(led);
  await expect.poll(() => input('behind')).toBeTruthy();
  const select: Element = input('behind');
  if (!(select instanceof HTMLSelectElement)) throw new Error('expected a list');
  expect([...select.options].map((option) => option.textContent?.trim())).toEqual([
    'none',
    decal.id(),
  ]);

  change(select, decal.id());

  expect(led.behind()).toBe(decal);
});
