import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const added = () => [...document.querySelectorAll<HTMLElement>('[data-part="label"]')].at(-1)!;
const style = () => getComputedStyle(added());

/** A workshop with a new label, selected as new things are. */
const withLabel = async () => {
  const workshop = mountWorkshop();
  workshop.part('add-label').click();
  await expect.poll(() => workshop.input('text')).toBeTruthy();

  return workshop;
};

test('adds lettering that is written, sized and turned from its properties', async () => {
  const { editor, input, change } = await withLabel();

  change(input('text'), 'Drive');
  change(input('size'), '14');
  change(input('turn'), '90');

  expect(added().textContent?.trim()).toBe('Drive');
  expect([style().fontSize, added().style.rotate]).toEqual(['14px', '90deg']);
  expect(editor.issues()).toEqual([]);
});

test('sets a label on a plate, and takes the plate away again', async () => {
  const { editor, input } = await withLabel();
  const bare = style().backgroundColor;

  input('plate').click();
  expect(style().backgroundColor).not.toBe(bare);
  expect(editor.spec().controls.at(-1)).toMatchObject({ plate: true });

  input('plate').click();
  expect(style().backgroundColor).toBe(bare);
  expect(editor.spec().controls.at(-1)).not.toHaveProperty('plate');
});

test('gives a label a colour of its own', async () => {
  const { find } = await withLabel();

  find('[data-swatch="signal"]').click();

  expect(style().color).toBe('rgb(185, 58, 47)');
});

test.each([
  ['felt', 'Permanent Marker'],
  ['hand', 'Caveat'],
])('writes a %s label straight on the panel', async (look, face) => {
  const { change, input } = await withLabel();

  change(input('style'), look);

  await expect.poll(() => style().fontFamily).toContain(face);
  expect([style().backgroundImage, style().clipPath]).toEqual(['none', 'none']);
});

test('has no pin on the board', async () => {
  const { editor, all } = await withLabel();
  editor.flip();
  await Promise.resolve();

  expect(all('[data-pin="label1"]')).toHaveLength(0);
});

test('shows nothing but the socket inside a jack being designed', () => {
  const { find } = mountWorkshop();

  // The name read out by a screen reader is all the text there is, and unseen.
  expect(find('[data-jack="out"]').textContent?.trim()).toBe('Out output');
});
