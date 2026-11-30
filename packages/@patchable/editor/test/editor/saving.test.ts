import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor, type Editor } from '../../src/editor/create-editor.js';

const tick = () => Promise.resolve();
const written = (editor: Editor) => JSON.stringify(editor.spec());

test('has nothing unsaved when freshly opened', () => {
  const editor = createEditor(oscillator);

  expect([editor.unsaved(), editor.saved().id]).toEqual([false, undefined]);
});

test('is unsaved after a change, and not once it is undone', async () => {
  const editor = createEditor(oscillator);

  editor.model().name.set('Mine');
  await tick();
  expect(editor.unsaved()).toBe(true);

  editor.undo();
  expect(editor.unsaved()).toBe(false);
});

test('is saved as it was written, under an id, without that being undoable', async () => {
  const editor = createEditor(oscillator);
  editor.model().name.set('Mine');
  await tick();

  editor.markSaved({ id: 'one', text: written(editor) });

  expect([editor.unsaved(), editor.saved().id]).toEqual([false, 'one']);
  editor.undo();
  expect([editor.unsaved(), editor.saved().id]).toEqual([true, 'one']);
});

test('opens a saved module under its id, and undo goes back to the one before', async () => {
  const editor = createEditor(oscillator);

  editor.start(output, 'two');
  await tick();
  expect([editor.saved().id, editor.unsaved()]).toEqual(['two', false]);

  editor.undo();
  expect(editor.saved().id).toBeUndefined();
});

test('counts an imported module as not saved yet', () => {
  const editor = createEditor(oscillator);

  editor.importModule(JSON.stringify(output));

  expect(editor.unsaved()).toBe(true);
});
