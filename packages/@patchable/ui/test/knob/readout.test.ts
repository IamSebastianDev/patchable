import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mountRack } from '../fixtures/mount-rack.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const value = () => document.querySelector<HTMLElement>('[data-part="knob-value"]')!;
const opacity = () => getComputedStyle(value()).opacity;

test('prints a value only while the knob is pointed at or in use', async () => {
  const { dial } = mountRack();
  await userEvent.unhover(dial());
  expect(opacity()).toBe('0');

  await userEvent.hover(dial());
  expect(opacity()).toBe('0.7');

  await userEvent.unhover(dial());
  dial().focus();
  expect(opacity()).toBe('0.7');
});

test('prints it always or never, as picked', async () => {
  const { editor, find, change, input } = mountWorkshop();
  editor.select(editor.model().controls()[0]);
  await expect.poll(() => input('size')).toBeTruthy();
  const pick = find('[data-field="readout"]');
  if (!(pick instanceof HTMLSelectElement)) throw new Error('expected a select');

  change(pick, 'always');
  expect(opacity()).toBe('0.7');

  change(pick, 'never');
  expect(getComputedStyle(value()).visibility).toBe('hidden');
});
