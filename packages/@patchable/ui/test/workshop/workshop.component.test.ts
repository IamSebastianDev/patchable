import { output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const key = (name: string) => new KeyboardEvent('keydown', { key: name, bubbles: true });
const at = (clientX: number, clientY: number) => ({ clientX, clientY, bubbles: true });
const shownJson = () => document.querySelector('[data-part="source"]')!.textContent;
const front = () => document.querySelector('[data-module="draft"]')!;

test('starts on a copy of the oscillator, with a handle per control', () => {
  const { all, input } = mountWorkshop();

  expect(all('[data-handle]').map((node) => node.dataset['handle'])).toEqual([
    'tune',
    'out',
    'tune_name',
    'out_name',
  ]);
  expect(shownJson()).toContain('"Oscillator"');
  expect(input('name').value).toBe('Oscillator');
});

test('adds a part, draws it and inspects it', () => {
  const { part, input, all } = mountWorkshop();

  part('add-knob').click();

  expect(all('[data-part="knob-dial"]')).toHaveLength(2);
  expect(input('id').value).toBe('knob1');
  expect(shownJson()).toContain('"knob1"');
});

test('leaves the drawing in place while the module changes', () => {
  const { handle, press, input, change, part } = mountWorkshop();
  const panel = front();
  const tune = handle('tune');
  press(tune);

  change(input('default'), '100');
  part('add-input').click();

  expect(front()).toBe(panel);
  expect(handle('tune')).toBe(tune);
});

test('binds its fields straight to the module', () => {
  const { handle, press, input, change, control, all } = mountWorkshop();
  press(handle('tune_name'));

  change(input('text'), 'Pitch');

  expect(handle('tune_name').dataset['selected']).toBe('true');
  expect(control('tune_name')).toMatchObject({ text: 'Pitch' });
  expect(all('[data-part="label"]')[0]?.textContent?.trim()).toBe('Pitch');
});

test('treats an emptied place as automatic again', () => {
  const { handle, press, input, change, control } = mountWorkshop();
  press(handle('tune'));

  change(input('x'), '20');
  expect([control('tune'), handle('tune').style.left]).toMatchObject([{ x: 20 }, '20px']);

  change(input('x'), '');
  expect(control('tune')).not.toHaveProperty('x');
  expect(handle('tune').style.left).toBe('45px');
  expect(input('x').placeholder).toBe('45');
});

test('renames without losing the field, the selection or the wires', () => {
  const { handle, press, input, change, wires } = mountWorkshop();
  press(handle('tune'));
  const field = input('id');

  change(field, 'pitch');

  expect(input('id')).toBe(field);
  expect(handle('pitch').dataset['selected']).toBe('true');
  expect(wires()[0]).toEqual(['pitch', 'osc.frequency']);
});

test('says what is wrong with the module', () => {
  const { handle, press, input, change, all } = mountWorkshop();
  press(handle('tune'));

  change(input('max'), '1');
  expect(all('[data-part="issues"] li').length).toBeGreaterThan(0);

  change(input('max'), '2000');
  expect(all('[data-part="no-issues"]')).toHaveLength(1);
});

test('edits the module itself when nothing is selected', () => {
  const { input, change, editor } = mountWorkshop();

  change(input('category'), 'Mine');
  change(input('label'), 'LEAD');

  expect(editor.spec()).toMatchObject({ category: 'Mine', label: 'LEAD' });
  expect(front().textContent).toContain('LEAD');
});

test.each([
  [
    'tune',
    [
      'id',
      'x',
      'y',
      'name',
      'description',
      'min',
      'max',
      'default',
      'size',
      'style',
      'format',
      'curve',
    ],
  ],
  ['out', ['id', 'x', 'y', 'name', 'description', 'style']],
])('shows the fields that %s has', (id, fields) => {
  const { handle, press, all } = mountWorkshop();

  press(handle(id));

  expect(all('[data-field]').map((node) => node.dataset['field'])).toEqual(fields);
});

test('picks the normal of an input from the other inputs', () => {
  const { editor, handle, press, input, change, control, all } = mountWorkshop();
  editor.importModule(JSON.stringify(output));
  press(handle('r'));

  expect(all('[data-field="normal"] option').map((o) => o.textContent?.trim())).toEqual([
    'none',
    'l',
  ]);
  change(input('normal'), 'none');
  expect(control('r')).not.toHaveProperty('normal');

  change(input('normal'), 'l');
  expect(control('r')).toMatchObject({ normal: 'l' });
});

test('moves a control by dragging its handle', () => {
  const { handle, control } = mountWorkshop();

  handle('out').dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(110, 70)));

  expect(control('out')).toMatchObject({ x: 55, y: 306 });
  expect(handle('out').style.left).toBe('55px');
});

test.each(['tune', 'out'])('takes the %s control along while dragging', (id) => {
  const { handle, control } = mountWorkshop();
  const drawn = () =>
    front()
      .querySelector(id === 'tune' ? '[data-part="knob-dial"]' : '[data-jack="out"]')!
      .getBoundingClientRect();
  const before = drawn();

  handle(id).dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  // Alt, so that nothing it passes pulls it in.
  window.dispatchEvent(new PointerEvent('pointermove', { ...at(110, 60), altKey: true }));
  expect([drawn().x - before.x, drawn().y - before.y]).toEqual([10, -40]);

  // A gesture taken away puts it back, with no place of its own.
  window.dispatchEvent(new PointerEvent('pointercancel'));
  expect(drawn().y).toBe(before.y);
  expect(control(id)).not.toHaveProperty('x');
});

test('leaves a control where it was after a mere click', () => {
  const { handle, press, control } = mountWorkshop();

  press(handle('tune'));

  expect(control('tune')).not.toHaveProperty('x');
});

test('nudges and deletes the selection with the keyboard', () => {
  const { handle, press, part, control, all } = mountWorkshop();
  press(handle('tune'));

  part('stage').dispatchEvent(key('ArrowDown'));
  expect(control('tune')).toMatchObject({ x: 45, y: 97 });

  part('stage').dispatchEvent(key('Delete'));
  expect(all('[data-handle]')).toHaveLength(3);
});

test('flips with the button beside the module', () => {
  const { part } = mountWorkshop();
  const button = part('flip').getBoundingClientRect();

  // The icon at its full size, in a button beside the module and not on it.
  expect(part('flip').querySelector('svg')!.getBoundingClientRect().width).toBe(20);
  expect(button.right).toBeLessThan(front().getBoundingClientRect().left);

  part('flip').click();
  expect(front().getBoundingClientRect().width).toBe(0);
  expect(part('flip').getBoundingClientRect().x).toBe(button.x);

  part('flip').click();
  expect(front().getBoundingClientRect().width).toBeGreaterThan(0);
});

test('deletes the selection with the button on the rail', () => {
  const { part, handle, press, all } = mountWorkshop();
  const remove = () => part('remove');
  expect(remove().closest('nav')).not.toBeNull();
  expect(remove().hasAttribute('disabled')).toBe(true);

  press(handle('tune'));
  remove().click();

  expect(all('[data-handle]')).toHaveLength(3);
  expect(remove().hasAttribute('disabled')).toBe(true);
});
