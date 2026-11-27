import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const key = (name: string) => new KeyboardEvent('keydown', { key: name, bubbles: true });
const at = (clientX: number, clientY: number) => ({ clientX, clientY, bubbles: true });

test('starts on a copy of the oscillator, with a handle per control', () => {
  const { all, input, area } = mountWorkshop();

  expect(all('[data-handle]').map((node) => node.dataset['handle'])).toEqual(['tune', 'out']);
  expect(area().value).toContain('"Oscillator"');
  expect(input('name').value).toBe('Oscillator');
});

test('adds a part, draws it and inspects it', () => {
  const { all, part, input, area } = mountWorkshop();

  part('add-knob').click();

  expect(all('[data-part="knob-label"]').map((node) => node.textContent)).toContain('Knob');
  expect(input('id').value).toBe('knob1');
  expect(area().value).toContain('"knob1"');
});

test('selects by pressing a control and edits its fields', () => {
  const { handle, press, input, change, control, all } = mountWorkshop();
  press(handle('tune'));

  change(input('label'), 'Pitch');

  expect(handle('tune').dataset['selected']).toBe('true');
  expect(control('tune')).toMatchObject({ label: 'Pitch' });
  expect(all('[data-part="knob-label"]')[0]?.textContent).toBe('Pitch');
});

test('keeps the form in place while its values change', () => {
  const { handle, press, input, change } = mountWorkshop();
  press(handle('tune'));
  const field = input('max');

  change(field, '1000');

  expect(input('max')).toBe(field);
  expect(field.value).toBe('1000');
});

test('puts back a value that was refused', () => {
  const { handle, press, input, change } = mountWorkshop();
  press(handle('tune'));

  change(input('max'), 'lots');

  expect(input('max').value).toBe('2000');
});

test('follows a rename', () => {
  const { handle, press, input, change, control } = mountWorkshop();
  press(handle('tune'));

  change(input('id'), 'pitch');

  expect(control('pitch')).toBeDefined();
  expect(input('id').value).toBe('pitch');
});

test('moves a control by dragging its handle', () => {
  const { handle, control } = mountWorkshop();
  handle('out').dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(110, 70)));

  expect(control('out')).toMatchObject({ x: 55, y: 306 });
  expect(handle('out').style.left).toBe('55px');
});

test('nudges and deletes the selection with the keyboard', () => {
  const { handle, press, part, control, all } = mountWorkshop();
  press(handle('tune'));

  part('stage').dispatchEvent(key('ArrowDown'));
  expect(control('tune')).toMatchObject({ x: 45, y: 97 });

  part('stage').dispatchEvent(key('Delete'));
  expect(all('[data-handle]')).toHaveLength(1);
});

test('lists problems and keeps the last good panel', () => {
  const { write, editor, all } = mountWorkshop();
  const spec = editor.draft.spec();

  write(JSON.stringify({ ...spec, wires: [['nope', 'osc.frequency']] }));

  expect(all('[data-part="issues"] li')).toHaveLength(1);
  expect(all('[data-handle]')).toHaveLength(2);

  write(JSON.stringify(spec));
  expect(all('[data-part="issues"] li')).toHaveLength(0);
});

test('keeps half typed JSON as it is', () => {
  const { write, area, all } = mountWorkshop();

  write('{ "name": ');

  expect(area().value).toBe('{ "name": ');
  expect(all('[data-part="issues"] li')).toHaveLength(1);
});

test('steps the handles aside while testing the sound', () => {
  const { part, handle } = mountWorkshop();

  part('test').click();

  expect(part('test').dataset['powered']).toBe('true');
  expect(getComputedStyle(handle('tune')).display).toBe('none');
});

test('opens another module from the library', () => {
  const { picker, change, all } = mountWorkshop();

  change(picker(), 'output');

  expect(all('[data-handle]').map((node) => node.dataset['handle'])).toEqual(['volume', 'l', 'r']);
});

test('keeps the rows that two selections share, and shows the new values', () => {
  const { handle, press, input } = mountWorkshop();
  press(handle('tune'));
  const label = input('label');

  press(handle('out'));

  expect(input('label')).toBe(label);
  expect(label.value).toBe('Out');
});

test('offers the normals of the selected jack', async () => {
  const { editor, handle, press, input, all } = mountWorkshop();
  editor.open('output');
  const offered = () => all('[data-field="normal"] option').map((option) => option.textContent);

  press(handle('r'));
  expect(offered()).toEqual(['none', 'l']);
  // A select is filled a microtask later, once its options are there.
  await expect.poll(() => input('normal').value).toBe('l');

  press(handle('l'));
  expect(offered()).toEqual(['none', 'r']);
  await expect.poll(() => input('normal').value).toBe('');
});
