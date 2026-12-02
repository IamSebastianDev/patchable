import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor } from '../../src/editor/create-editor.js';
import { blankModule } from '../../src/starter/blank-module.js';

test('starts on a valid copy of the oscillator', () => {
  const editor = createEditor(oscillator);

  expect(editor.spec().name).toBe('Oscillator');
  expect(editor.issues()).toEqual([]);
});

test('selects what it adds, and removes what is selected', () => {
  const editor = createEditor(oscillator);

  editor.add('input');
  expect(editor.selection()).toBe(editor.model().controls().at(-1));
  editor.removeSelected();

  editor.insert('biquadFilter');
  expect(editor.selection()).toBe(editor.model().nodes().at(-1));
  editor.removeSelected();

  expect(editor.selection()).toBeUndefined();
  expect(editor.spec().controls).toHaveLength(oscillator.controls.length);
  expect(editor.spec().nodes).toHaveLength(1);
});

test('imports another module as a fresh model', () => {
  const editor = createEditor(oscillator);
  const before = editor.model();

  editor.importModule(JSON.stringify(output));

  expect(editor.model()).not.toBe(before);
  expect(editor.spec().name).toBe('Output');
});

test('says what is wrong with the module', () => {
  const editor = createEditor(oscillator);

  editor.model().name.set('');

  expect(editor.issues()).toMatchObject([{ code: 'shape' }]);
});

test('flips between the panel and the board, letting go of the selection', () => {
  const editor = createEditor(oscillator);
  editor.add('knob');

  editor.flip();
  expect([editor.side(), editor.selection()]).toEqual(['back', undefined]);

  editor.flip();
  expect(editor.side()).toBe('front');
});

test('starts over from a blank or an existing module, on its front', () => {
  const editor = createEditor(oscillator);
  editor.add('knob');
  editor.flip();

  editor.start(blankModule);

  expect(editor.spec()).toEqual({ ...blankModule, id: ':Untitled' });
  expect(editor.issues()).toEqual([expect.objectContaining({ path: 'creator' })]);
  expect([editor.side(), editor.selection()]).toEqual(['front', undefined]);
  editor.model().creator.set('A maker');
  expect(editor.issues()).toEqual([]);
  expect(editor.spec().id).toBe('A maker:Untitled');
});

test('starts from a copy, leaving the original alone', () => {
  const editor = createEditor(oscillator);

  editor.start(output);
  editor.model().name.set('Mine');

  expect(output.name).toBe('Output');
});
