import { output } from '@patchable/modules';
import { expect, test } from 'vitest';
import { createEditor } from '../../src/editor/create-editor.js';

test('starts on a valid copy of the oscillator', () => {
  const editor = createEditor();

  expect(editor.spec().name).toBe('Oscillator');
  expect(editor.issues()).toEqual([]);
});

test('selects what it adds, and removes what is selected', () => {
  const editor = createEditor();

  editor.add('input');
  expect(editor.selection()).toBe(editor.model().controls().at(-1));
  editor.removeSelected();

  editor.insert('biquadFilter');
  expect(editor.selection()).toBe(editor.model().nodes().at(-1));
  editor.removeSelected();

  expect(editor.selection()).toBeUndefined();
  expect(editor.spec().controls).toHaveLength(2);
  expect(editor.spec().nodes).toHaveLength(1);
});

test('imports another module as a fresh model', () => {
  const editor = createEditor();
  const before = editor.model();

  editor.importModule(JSON.stringify(output));

  expect(editor.model()).not.toBe(before);
  expect(editor.spec().name).toBe('Output');
});

test('says what is wrong with the module', () => {
  const editor = createEditor();

  editor.model().name.set('');

  expect(editor.issues()).toMatchObject([{ code: 'shape' }]);
});

test('flips between the panel and the board, letting go of the selection', () => {
  const editor = createEditor();
  editor.add('knob');

  editor.flip();
  expect([editor.side(), editor.selection()]).toEqual(['back', undefined]);

  editor.flip();
  expect(editor.side()).toBe('front');
});
