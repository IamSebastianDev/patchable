import { afterEach, expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const dialog = () => document.querySelector('dialog');
const press = (selector: string) => document.querySelector<HTMLElement>(selector)!.click();
const answer = async (with_: string) => {
  await vi.waitUntil(() => document.querySelector(`[data-answer="${with_}"]`));
  press(`[data-answer="${with_}"]`);
};

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog());
});

/** Presses the save shortcut. */
const save = () =>
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 's', metaKey: true, bubbles: true }),
  );

/** A workshop whose module has a change that is not saved. */
const changed = async () => {
  const workshop = mountWorkshop();
  workshop.editor.model().name.set('Mine');
  await expect.poll(() => workshop.part('save').matches(':disabled')).toBe(false);

  return workshop;
};

test('saves from the rail, which is idle with nothing to save', async () => {
  const { editor, library, part } = mountWorkshop();
  expect(part('save').matches(':disabled')).toBe(true);
  editor.add('knob');
  await expect.poll(() => part('save').matches(':disabled')).toBe(false);

  part('save').click();

  expect(library().map(({ id }) => id)).toEqual(['saved1']);
  expect([editor.unsaved(), part('save').dataset['unsaved']]).toEqual([false, 'false']);
});

test('saves with the keyboard, again to the same place', async () => {
  const { editor, library } = await changed();
  save();
  await Promise.resolve();
  editor.model().name.set('Mine again');
  save();

  expect(library().map(({ spec }) => spec.name)).toEqual(['Mine again']);
});

test('opens a saved module from the plus dialog', async () => {
  const { editor, part } = await changed();
  part('save').click();
  part('new').click();
  await vi.waitUntil(() => dialog()?.open);
  press('[data-start="blank"]');
  await expect.poll(() => editor.spec().name).toBe('Untitled');

  part('new').click();
  await vi.waitUntil(() => dialog()?.open);
  press('[data-shelf="custom"] [data-pick="Mine"]');

  await expect.poll(() => editor.spec().name).toBe('Mine');
  expect([editor.saved().id, editor.unsaved()]).toEqual(['saved1', false]);
});

test.each([
  ['cancel', 'Mine', 0],
  ['leave', 'Untitled', 0],
  ['save', 'Untitled', 1],
])('asks before replacing unsaved changes, and answers %s', async (choice, name, kept) => {
  const { editor, library, part } = await changed();
  part('new').click();
  await vi.waitUntil(() => dialog()?.open);
  press('[data-start="blank"]');

  await answer(choice);

  await expect.poll(dialog).toBeNull();
  await expect.poll(() => editor.spec().name).toBe(name);
  expect(library()).toHaveLength(kept);
});
