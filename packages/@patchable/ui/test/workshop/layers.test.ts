import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const group = (name: string) => document.querySelector<HTMLElement>(`[data-layers="${name}"]`)!;
const rows = (name: string) =>
  [...group(name).querySelectorAll<HTMLElement>('[data-layer] span')].map((row) =>
    row.textContent.trim(),
  );
const row = (id: string) => document.querySelector<HTMLElement>(`[data-layer="${id}"]`)!;

/** Drags one row to the place of another. */
const dragTo = (from: string, to: string) => {
  const init = { dataTransfer: new DataTransfer(), bubbles: true, cancelable: true };
  row(from).dispatchEvent(new DragEvent('dragstart', init));
  row(to).dispatchEvent(new DragEvent('dragover', init));
  row(to).dispatchEvent(new DragEvent('drop', init));
  row(from).dispatchEvent(new DragEvent('dragend', init));
};

/** A workshop with two decals behind the oscillator's parts. */
const stacked = async () => {
  const workshop = mountWorkshop();
  workshop.editor.decorate('square');
  workshop.editor.decorate('circle');
  await Promise.resolve();

  return workshop;
};

test('lists what is on the panel, topmost first, and what is printed behind', async () => {
  await stacked();

  expect(rows('panel')).toEqual(['Out', 'Tune', 'out', 'tune']);
  expect(rows('behind')).toEqual(['decal2', 'decal1']);
});

test('lists the nodes on the back', async () => {
  const { editor } = await stacked();
  expect(group('nodes').hidden).toBe(true);

  editor.flip();

  expect([group('nodes').hidden, group('panel').hidden]).toEqual([false, true]);
  expect(rows('nodes')).toEqual(['osc · oscillator']);
});

test('selects from the list, and shows what is selected', async () => {
  const { editor, handle } = await stacked();

  row('decal1').click();

  expect(editor.selection()?.id()).toBe('decal1');
  expect(row('decal1').dataset['selected']).toBe('true');
  handle('tune').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  window.dispatchEvent(new PointerEvent('pointerup'));
  expect(row('tune').dataset['selected']).toBe('true');
});

test('restacks by dragging a row, as one step to undo', async () => {
  const { editor } = await stacked();

  dragTo('decal1', 'decal2');

  expect(rows('behind')).toEqual(['decal1', 'decal2']);
  editor.undo();
  expect(rows('behind')).toEqual(['decal2', 'decal1']);
});

test('keeps everything where it was when hardware is restacked', async () => {
  const { editor, handle } = mountWorkshop();
  editor.add('knob');
  await Promise.resolve();
  const place = (id: string) => handle(id).getBoundingClientRect().top;
  const before = [place('tune'), place('knob1')];

  dragTo('knob1', 'tune');

  expect([place('tune'), place('knob1')]).toEqual(before);
});

test('will not put a row down in another group', async () => {
  await stacked();

  dragTo('decal1', 'tune');

  expect(rows('behind')).toEqual(['decal2', 'decal1']);
});

test('restacks the drawing along with the list', async () => {
  const { all } = await stacked();
  const drawn = () =>
    all('[data-module="draft"] [data-part="decal"] .decal-shape').map((path) =>
      path.getAttribute('d'),
    );
  const [square, circle] = drawn();

  dragTo('decal1', 'decal2');

  expect(drawn()).toEqual([circle, square]);
});

test('draws the new order on a face that is opened afresh too', async () => {
  const { editor, all } = await stacked();
  dragTo('decal1', 'decal2');

  editor.start(editor.spec());
  await Promise.resolve();

  expect(all('[data-layers="behind"] [data-layer]').map((found) => found.dataset['layer'])).toEqual(
    ['decal1', 'decal2'],
  );
});

test('shows the properties of what is picked on a section of their own', async () => {
  const { part, input } = await stacked();
  document.querySelector<HTMLElement>('[data-section="layers"]')!.click();

  row('decal1').click();
  await expect.poll(() => input('shape')).toBeTruthy();
  expect(input('shape').checkVisibility()).toBe(false);

  document.querySelector<HTMLElement>('[data-section="properties"]')!.click();

  expect(input('shape').checkVisibility()).toBe(true);
  expect(part('aside').querySelectorAll('[data-group="Properties"]')).toHaveLength(1);
});
