import { decalShapes } from '@patchable/spec';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const fill = () => getComputedStyle(decal()).fill;
const decal = () => document.querySelector<SVGElement>('[data-part="decal"]')!;
const outline = () => decal().querySelector('.decal-shape')!.getAttribute('d');

test('puts a decal of the picked shape on the panel, which undo takes off', async () => {
  const { editor, all, part } = mountWorkshop();
  await expect.poll(() => all('[data-part^="add-decal-"]')).toHaveLength(decalShapes.length);

  part('add-decal-star').click();

  expect(editor.spec().controls.at(-1)).toEqual({ id: 'decal1', kind: 'decal', shape: 'star' });
  expect(editor.issues()).toEqual([]);
  await expect.poll(() => decal().getBoundingClientRect().width).toBeGreaterThan(40);
  editor.undo();
  expect(decal()).toBeNull();
});

test('changes shape, size and turn from its properties', async () => {
  const { part, input, change, find } = mountWorkshop();
  part('add-decal-bar').click();
  await expect.poll(() => input('size')).toBeTruthy();
  const before = outline();

  change(input('size'), '30');
  change(input('turn'), '90');
  const shape = find('[data-field="shape"]');
  if (shape instanceof HTMLSelectElement) change(shape, 'ring');

  expect([decal().style.width, decal().style.rotate]).toEqual(['30px', '90deg']);
  expect(outline()).not.toBe(before);
});

test('lies behind the controls, with its handle behind theirs', async () => {
  const { part, handle } = mountWorkshop();
  part('add-decal-square').click();
  await expect.poll(() => handle('decal1')).toBeTruthy();

  expect(getComputedStyle(decal()).zIndex).toBe('-10');
  expect(getComputedStyle(handle('decal1')).zIndex).toBe('-10');
});

test('has no pin on the board', async () => {
  const { editor, part, all } = mountWorkshop();
  const pins = () => all('[data-pin]').length;
  await expect.poll(pins).toBeGreaterThan(0);
  const before = pins();
  part('add-decal-circle').click();

  editor.flip();

  expect(pins()).toBe(before);
});

test('is cut off at the edge of the panel', async () => {
  const { find } = mountWorkshop();
  await expect.poll(() => find('[data-module="draft"]')).toBeTruthy();

  expect(getComputedStyle(find('[data-module="draft"]')).overflow).toBe('clip');
});

test('fills a decal with a colour of its own, or the module ink', async () => {
  const { editor, part, find } = mountWorkshop();
  part('add-decal-square').click();
  await expect.poll(() => find('[data-swatch="signal"]')).toBeTruthy();
  const ink = fill();

  find('[data-swatch="signal"]').click();

  expect(fill()).toBe('rgb(185, 58, 47)');
  expect(editor.spec().controls.at(-1)).toMatchObject({ color: 'signal' });
  find('[data-swatch="unset"]').click();
  expect(fill()).toBe(ink);
});

test('rounds the corners of the rectangles, which stay circular when stretched', async () => {
  const { editor, part, input, change, find } = mountWorkshop();
  part('add-decal-square').click();
  await expect.poll(() => input('rounding')?.value).toBe('0');

  change(input('size'), '100');
  change(input('height'), '50');
  change(input('rounding'), '100');

  // A radius of 25 pixels, in a box twice as wide as it is tall.
  expect(outline()).toContain('A25 50 ');
  expect(editor.spec().controls.at(-1)).toMatchObject({ rounding: 100 });
  const shape = find('[data-field="shape"]');
  if (shape instanceof HTMLSelectElement) change(shape, 'star');
  await expect.poll(() => input('rounding').closest('[hidden]')).toBeTruthy();
});
