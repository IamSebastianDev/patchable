import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const key = (name: string) => new KeyboardEvent('keydown', { key: name, bubbles: true });
/** Nørd notices removed elements a moment after they are gone. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 20));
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

test('says what is wrong with a value, and does not write it', () => {
  const { handle, press, input, change, control, all } = mountWorkshop();
  press(handle('tune'));
  const errors = () => all('[data-error="max"]').map((node) => node.textContent);

  change(input('max'), '');

  expect(errors()).toEqual(['Enter a number.']);
  expect(input('max').value).toBe('');
  expect(control('tune')).toMatchObject({ max: 2000 });

  change(input('max'), '1000');
  expect(errors()).toEqual([]);
  expect(control('tune')).toMatchObject({ max: 1000 });
});

test('refuses an id that is taken', () => {
  const { handle, press, input, change, control, all } = mountWorkshop();
  press(handle('tune'));

  change(input('id'), 'out');

  expect(all('[data-error="id"]')[0]?.textContent).toBe('Another control has this id.');
  expect(control('tune')).toBeDefined();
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
  expect(all('[data-part="no-issues"]')).toHaveLength(1);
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

test('gives each selection its own form', () => {
  const { handle, press, input } = mountWorkshop();
  press(handle('tune'));
  const label = input('label');

  press(handle('out'));

  expect(input('label')).not.toBe(label);
  expect(input('label').value).toBe('Out');
});

test('follows changes made to the module elsewhere, without writing them back', () => {
  const { editor, handle, press, input, write, control } = mountWorkshop();
  press(handle('tune'));
  const spec = editor.draft.spec();
  const controls = spec.controls.map((found) =>
    found.id === 'tune' ? { ...found, label: 'Pitch', max: 900, default: 100 } : found,
  );

  write(JSON.stringify({ ...spec, controls }));

  expect([input('label').value, input('max').value]).toEqual(['Pitch', '900']);
  expect(control('tune')).toMatchObject({ label: 'Pitch', max: 900, default: 100 });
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

test('leaves no subscription behind when one form replaces another', async () => {
  const { editor, handle, press } = mountWorkshop();
  const { spec } = editor.draft;
  const { subscribe } = spec;
  // Counts the subscriptions to the spec that are made from here on and not ended.
  let live = 0;
  spec.subscribe = (subscriber) => {
    live += 1;
    const unsubscribe = subscribe(subscriber);
    return () => {
      live -= 1;
      unsubscribe();
    };
  };
  const visit = () => {
    press(handle('out'));
    press(handle('tune'));
  };

  visit();
  await settled();
  const afterOnce = live;
  visit();
  visit();
  visit();
  await settled();

  expect(live).toBe(afterOnce);
});

test('takes zero as a number', () => {
  const { handle, press, input, change, control, all } = mountWorkshop();
  press(handle('tune'));

  change(input('default'), '0');
  change(input('x'), '0');

  expect(all('[data-error]')).toEqual([]);
  expect(control('tune')).toMatchObject({ default: 0, x: 0 });
});

test.each([
  ['tune', ['id', 'label', 'x', 'y', 'min', 'max', 'default', 'curve']],
  ['out', ['id', 'label', 'x', 'y']],
])('shows the fields that %s has', (id, fields) => {
  const { handle, press, all } = mountWorkshop();

  press(handle(id));

  expect(all('[data-field]').map((node) => node.dataset['field'])).toEqual(fields);
});

test.each(['tune', 'out'])('takes the %s control along while its handle is dragged', (id) => {
  const { handle, editor } = mountWorkshop();
  const drawn = () =>
    document
      .querySelector(
        `[data-module="draft"] ${id === 'tune' ? '[data-part="knob-dial"]' : '[data-jack="out"]'}`,
      )!
      .getBoundingClientRect();
  const before = { box: drawn(), spec: editor.draft.spec() };

  handle(id).dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointermove', at(110, 60)));

  expect([drawn().x - before.box.x, drawn().y - before.box.y]).toEqual([10, -40]);
  // The module itself changes only on release.
  expect(editor.draft.spec()).toBe(before.spec);

  window.dispatchEvent(new PointerEvent('pointercancel'));
  expect(drawn().y).toBe(before.box.y);
});
