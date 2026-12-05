import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createEditor } from '../../src/editor/create-editor.js';

test('chooses several, with no one selection while there are', () => {
  const editor = createEditor(oscillator);
  const [first, second] = editor.model().controls();

  editor.select(first);
  editor.toggle(second!);
  expect([editor.chosen(), editor.selection()]).toEqual([[first, second], undefined]);

  editor.toggle(first!);
  expect(editor.selection()).toBe(second);
});

test('keeps controls and nodes apart, and removes all that is chosen', () => {
  const editor = createEditor(oscillator);
  const [first, second] = editor.model().controls();
  editor.toggle(first!);
  editor.toggle(editor.model().nodes()[0]!);
  expect(editor.chosen()).toHaveLength(1);

  editor.select(first);
  editor.toggle(second!);
  const count = editor.model().controls().length;
  editor.removeSelected();

  expect([editor.model().controls().length, editor.chosen()]).toEqual([count - 2, []]);
});

test('removes one part, leaving the rest chosen, and keeps what is locked', () => {
  const editor = createEditor(oscillator);
  const [first, second] = editor.model().controls();
  editor.choose([first!, second!]);

  editor.remove([first!]);
  expect([editor.model().controls().includes(first!), editor.chosen()]).toEqual([false, [second]]);

  second!.locked.set(true);
  editor.remove([second!]);
  expect(editor.model().controls()).toContain(second);
});

test('lets go of what is hidden and leaves it in the module', () => {
  const editor = createEditor(oscillator);
  const [first] = editor.model().controls();
  const written = editor.spec();
  editor.select(first);

  editor.hide([first!]);
  expect(editor.chosen()).toEqual([]);
  editor.selectAll();
  expect(editor.chosen()).not.toContain(first);
  expect(editor.spec()).toEqual(written);

  editor.show([first!]);
  editor.selectAll();
  expect(editor.chosen()).toContain(first);
});
